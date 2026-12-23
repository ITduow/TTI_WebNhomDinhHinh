import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import {
  adminQuoteItemSyncSchema,
  syncQuoteItemsInTx,
} from "@/lib/admin-quote-sync";

const updateQuoteSchema = z.object({
  status: z.enum(["NEW", "QUOTED", "WON", "CANCELLED"]).optional(),
  note: z.string().max(2000).optional().nullable(),
  internalNote: z.string().max(2000).optional().nullable(),
  quotedBy: z.string().max(100).optional().nullable(),
  vatRate: z.coerce.number().int().min(0).max(20).optional(),
  shippingFeeVnd: z.coerce.number().int().min(0).optional(),
  discountVnd: z.coerce.number().int().min(0).optional(),
  grandTotalVnd: z.coerce.number().int().min(0).optional(),
  items: z.array(adminQuoteItemSyncSchema).optional(),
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
      let syncedTotals:
        | { totalMeters: number; estimatedWeightKg: number; subtotalVnd: number }
        | undefined;

      if (items !== undefined) {
        syncedTotals = await syncQuoteItemsInTx(tx, id, items);
      }

      const existing = await tx.quoteRequest.findUnique({
        where: { id },
        select: { vatRate: true, shippingFeeVnd: true, discountVnd: true },
      });

      const nextData: Record<string, unknown> = { ...quoteFields };
      if (syncedTotals) {
        nextData.totalMeters = syncedTotals.totalMeters;
        nextData.estimatedWeightKg = syncedTotals.estimatedWeightKg;

        const vatRate = quoteFields.vatRate ?? existing?.vatRate ?? 8;
        const discountVnd = quoteFields.discountVnd ?? existing?.discountVnd ?? 0;
        const shippingFeeVnd =
          quoteFields.shippingFeeVnd ?? existing?.shippingFeeVnd ?? 0;
        const taxable = Math.max(0, syncedTotals.subtotalVnd - discountVnd);
        const vatAmount = Math.round((taxable * vatRate) / 100);
        nextData.grandTotalVnd = taxable + vatAmount + shippingFeeVnd;
      }

      return tx.quoteRequest.update({
        where: { id },
        data: nextData,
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
