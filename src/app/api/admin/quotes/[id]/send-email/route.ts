import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendOfficialQuoteToCustomerEmail } from "@/lib/email";

const sendQuoteEmailSchema = z.object({
  recipientEmail: z.string().trim().email("Email khách hàng không hợp lệ"),
  customMessage: z.string().trim().max(2000).optional().nullable(),
  quotedBy: z.string().trim().max(100).optional().nullable(),
  vatRate: z.coerce.number().int().min(0).max(20).optional(),
  shippingFeeVnd: z.coerce.number().int().min(0).optional(),
  discountVnd: z.coerce.number().int().min(0).optional(),
  grandTotalVnd: z.coerce.number().int().min(0).optional(),
  internalNote: z.string().max(2000).optional().nullable(),
  items: z
    .array(
      z.object({
        id: z.string(),
        pricingMode: z
          .enum(["PER_METER", "PER_KG", "PER_UNIT"])
          .default("PER_METER"),
        unitPriceVnd: z.coerce.number().int().min(0).default(0),
        machiningFeeVnd: z.coerce.number().int().min(0).default(0),
        lineTotalVnd: z.coerce.number().int().min(0).default(0),
      })
    )
    .optional(),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = sendQuoteEmailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.flatten().fieldErrors.recipientEmail?.[0] ||
            "Dữ liệu gửi báo giá không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const existing = await prisma.quoteRequest.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn báo giá." },
        { status: 404 }
      );
    }

    const input = parsed.data;

    // 1. Persist latest pricing edits + recipient email before sending
    const updatedQuote = await prisma.$transaction(async (tx) => {
      if (input.items && input.items.length > 0) {
        for (const it of input.items) {
          await tx.quoteItem.update({
            where: { id: it.id },
            data: {
              pricingMode: it.pricingMode,
              unitPriceVnd: it.unitPriceVnd,
              machiningFeeVnd: it.machiningFeeVnd,
              lineTotalVnd: it.lineTotalVnd,
            },
          });
        }
      }

      const nextStatus =
        existing.status === "NEW" ? "QUOTED" : existing.status;

      return tx.quoteRequest.update({
        where: { id },
        data: {
          email: input.recipientEmail,
          status: nextStatus,
          quotedBy: input.quotedBy ?? existing.quotedBy ?? "Mrs. Châu",
          internalNote:
            input.internalNote !== undefined
              ? input.internalNote
              : existing.internalNote,
          vatRate: input.vatRate ?? existing.vatRate,
          shippingFeeVnd: input.shippingFeeVnd ?? existing.shippingFeeVnd,
          discountVnd: input.discountVnd ?? existing.discountVnd,
          grandTotalVnd: input.grandTotalVnd ?? existing.grandTotalVnd,
        },
        include: { items: true },
      });
    });

    const subtotalVnd = updatedQuote.items.reduce(
      (sum, it) => sum + (it.lineTotalVnd || 0),
      0
    );
    const taxable = Math.max(0, subtotalVnd - (updatedQuote.discountVnd || 0));
    const vatAmountVnd = Math.round(
      (taxable * (updatedQuote.vatRate ?? 8)) / 100
    );
    const grandTotalVnd =
      taxable + vatAmountVnd + (updatedQuote.shippingFeeVnd || 0);

    if (subtotalVnd <= 0 && grandTotalVnd <= 0) {
      return NextResponse.json(
        {
          error:
            "Vui lòng nhập Đơn giá (VNĐ) cho ít nhất 1 dòng sản phẩm trước khi gửi Email Báo Giá cho khách.",
        },
        { status: 400 }
      );
    }

    // 2. Send official B2B quotation email via Resend
    const emailResult = await sendOfficialQuoteToCustomerEmail({
      quoteCode: updatedQuote.quoteCode,
      recipientEmail: input.recipientEmail,
      customerName: updatedQuote.customerName,
      companyName: updatedQuote.companyName,
      phone: updatedQuote.phone,
      shippingAddress: updatedQuote.shippingAddress,
      quotedBy: updatedQuote.quotedBy,
      customMessage: input.customMessage || null,
      vatRate: updatedQuote.vatRate,
      shippingFeeVnd: updatedQuote.shippingFeeVnd,
      discountVnd: updatedQuote.discountVnd,
      subtotalVnd,
      vatAmountVnd,
      grandTotalVnd,
      totalMeters: updatedQuote.totalMeters,
      estimatedWeightKg: updatedQuote.estimatedWeightKg,
      items: updatedQuote.items,
    });

    if (!emailResult.sent) {
      return NextResponse.json(
        {
          error:
            typeof emailResult.error === "string"
              ? emailResult.error
              : "Gửi email thất bại. Kiểm tra cấu hình RESEND_API_KEY.",
        },
        { status: 502 }
      );
    }

    // Ensure grandTotalVnd is synced in DB
    const finalQuote =
      updatedQuote.grandTotalVnd !== grandTotalVnd
        ? await prisma.quoteRequest.update({
            where: { id },
            data: { grandTotalVnd },
            include: { items: true },
          })
        : updatedQuote;

    return NextResponse.json({
      sent: true,
      emailId: emailResult.id,
      recipientEmail: input.recipientEmail,
      data: finalQuote,
    });
  } catch (error) {
    console.error("POST /api/admin/quotes/[id]/send-email error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi gửi email báo giá cho khách." },
      { status: 500 }
    );
  }
}
