import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createQuoteSchema } from "@/lib/validators";
import { calculateCutMetrics, generateQuoteCode } from "@/lib/utils";
import {
  sendCustomerQuoteReceiptEmail,
  sendQuoteNotificationEmail,
} from "@/lib/email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const QUOTE_LIMIT = 5;
const QUOTE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`quote-submit:${ip}`, QUOTE_LIMIT, QUOTE_WINDOW_MS);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Bạn đã gửi quá nhiều yêu cầu báo giá trong thời gian ngắn. Vui lòng thử lại sau vài phút hoặc liên hệ Zalo 0879 176 529.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json();

    // Silent anti-bot honeypot trap (real users never fill website_hp)
    if (typeof body?.website_hp === "string" && body.website_hp.trim() !== "") {
      return NextResponse.json(
        {
          data: {
            quoteCode: "TTI-RECEIVED",
            totalMeters: 0,
            estimatedWeightKg: 0,
          },
          emailSent: false,
        },
        { status: 201 }
      );
    }

    const parsed = createQuoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu yêu cầu báo giá chưa hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Lookup official weights from DB for any matching profile SKUs
    const profileSkus = data.items
      .filter((i) => i.itemType === "PROFILE")
      .map((i) => i.profileSku);

    const dbProfiles = profileSkus.length
      ? await prisma.aluminumProfile.findMany({
          where: { sku: { in: profileSkus } },
          select: { sku: true, name: true, weightPerMeterKg: true, standardLengthM: true },
        })
      : [];

    const profileMap = new Map(dbProfiles.map((p) => [p.sku.toLowerCase(), p]));

    let grandTotalMeters = 0;
    let grandTotalWeight = 0;

    const preparedItems = data.items.map((item) => {
      if (item.itemType === "PROFILE") {
        const dbProfile = profileMap.get(item.profileSku.toLowerCase());
        const weightPerMeter =
          dbProfile?.weightPerMeterKg ?? item.weightPerMeterKg ?? 0;
        const { totalMeters, estimatedWeightKg } = calculateCutMetrics(
          item.cutLengthMm,
          item.quantity,
          weightPerMeter,
          dbProfile?.standardLengthM ?? 6
        );
        grandTotalMeters += totalMeters;
        grandTotalWeight += estimatedWeightKg;

        return {
          itemType: "PROFILE",
          profileSku: dbProfile?.sku || item.profileSku,
          profileName: dbProfile?.name || item.profileName || `Nhôm ${item.profileSku}`,
          cutLengthMm: item.cutLengthMm,
          quantity: item.quantity,
          unit: item.unit || "Đoạn",
          machiningNote: item.machiningNote || null,
          totalMeters,
          estimatedWeightKg,
        };
      }

      return {
        itemType: "ACCESSORY",
        profileSku: item.profileSku,
        profileName: item.profileName || item.profileSku,
        cutLengthMm: 0,
        quantity: item.quantity,
        unit: item.unit || "Cái",
        machiningNote: item.machiningNote || null,
        totalMeters: 0,
        estimatedWeightKg: 0,
      };
    });

    const quoteCode = generateQuoteCode();

    const createdQuote = await prisma.quoteRequest.create({
      data: {
        quoteCode,
        customerName: data.customerName,
        companyName: data.companyName || null,
        phone: data.phone,
        email: data.email || null,
        shippingAddress: data.shippingAddress || null,
        note: data.note || null,
        attachmentUrl: data.attachmentUrl || null,
        totalMeters: Number(grandTotalMeters.toFixed(3)),
        estimatedWeightKg: Number(grandTotalWeight.toFixed(2)),
        items: {
          create: preparedItems,
        },
      },
      include: {
        items: true,
      },
    });

    // Trigger Resend emails: (1) Internal notification to TTI + (2) Receipt confirmation to Customer
    let emailStatus: {
      sent: boolean;
      customerSent?: boolean;
      skipped?: boolean;
    } = { sent: false };
    try {
      const mailPayload = {
        quoteCode: createdQuote.quoteCode,
        customerName: createdQuote.customerName,
        companyName: createdQuote.companyName,
        phone: createdQuote.phone,
        email: createdQuote.email,
        shippingAddress: createdQuote.shippingAddress,
        note: createdQuote.note,
        attachmentUrl: createdQuote.attachmentUrl,
        totalMeters: createdQuote.totalMeters,
        estimatedWeightKg: createdQuote.estimatedWeightKg,
        items: createdQuote.items,
      };

      const [companyRes, customerRes] = await Promise.allSettled([
        sendQuoteNotificationEmail(mailPayload),
        createdQuote.email
          ? sendCustomerQuoteReceiptEmail(mailPayload)
          : Promise.resolve({ sent: false, skipped: true }),
      ]);

      const companyVal =
        companyRes.status === "fulfilled"
          ? companyRes.value
          : { sent: false, skipped: false };
      const customerVal =
        customerRes.status === "fulfilled"
          ? customerRes.value
          : { sent: false, skipped: true };

      emailStatus = {
        sent: companyVal.sent,
        customerSent: customerVal.sent,
        skipped: companyVal.skipped,
      };
    } catch (mailError) {
      console.error("Failed sending quote email:", mailError);
    }

    return NextResponse.json(
      {
        data: createdQuote,
        emailStatus,
        message: `Đã tiếp nhận yêu cầu báo giá ${createdQuote.quoteCode}. Bộ phận kinh doanh TTI sẽ phản hồi qua Zalo/Email sớm nhất.`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/quotes error:", error);
    return NextResponse.json(
      { error: "Không thể gửi yêu cầu báo giá. Vui lòng thử lại hoặc liên hệ Zalo 0879 176 529." },
      { status: 500 }
    );
  }
}
