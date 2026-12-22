import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const quoteItemPricingSchema = z.object({
  id: z.string(),
  pricingMode: z.enum(["PER_METER", "PER_KG", "PER_UNIT"]).default("PER_METER"),
  unitPriceVnd: z.coerce.number().int().min(0).default(0),
  machiningFeeVnd: z.coerce.number().int().min(0).default(0),
  lineTotalVnd: z.coerce.number().int().min(0).default(0),
});

const updateQuoteSchema = z.object({
  status: z.enum(["NEW", "QUOTED", "WON", "CANCELLED"]).optional(),
  note: z.string().max(2000).optional().nullable(),
  internalNote: z.string().max(2000).optional().nullable(),
  quotedBy: z.string().max(100).optional().nullable(),
  vatRate: z.coerce.number().int().min(0).max(20).optional(),
  shippingFeeVnd: z.coerce.number().int().min(0).optional(),
  discountVnd: z.coerce.number().int().min(0).optional(),
  grandTotalVnd: z.coerce.number().int().min(0).optional(),
  items: z.array(quoteItemPricingSchema).optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const quote = await prisma.quoteRequest.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!quote) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn báo giá." },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: quote });
  } catch (error) {
    console.error("GET /api/admin/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể tải chi tiết đơn báo giá." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateQuoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cập nhật đơn báo giá không hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { items, ...quoteFields } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (items && items.length > 0) {
        for (const item of items) {
          await tx.quoteItem.update({
            where: { id: item.id },
            data: {
              pricingMode: item.pricingMode,
              unitPriceVnd: item.unitPriceVnd,
              machiningFeeVnd: item.machiningFeeVnd,
              lineTotalVnd: item.lineTotalVnd,
            },
          });
        }
      }

      return tx.quoteRequest.update({
        where: { id },
        data: quoteFields,
        include: { items: true },
      });
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("PATCH /api/admin/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật đơn báo giá." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.quoteRequest.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/quotes/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa đơn báo giá." },
      { status: 500 }
    );
  }
}
