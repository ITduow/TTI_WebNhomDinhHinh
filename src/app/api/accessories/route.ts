import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category")?.trim();
    const series = searchParams.get("series")?.trim();
    const slot = searchParams.get("slot")?.trim();

    const where: Prisma.AccessoryWhereInput = { isActive: true };

    if (category) {
      where.category = category;
    }
    if (series) {
      where.compatibleSeries = { has: series };
    }
    if (slot && !Number.isNaN(Number(slot))) {
      where.compatibleSlotWidthMm = Number(slot);
    }
    if (q) {
      where.OR = [
        { sku: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { material: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const accessories = await prisma.accessory.findMany({
      where,
      orderBy: [{ category: "asc" }, { sku: "asc" }],
    });

    return NextResponse.json({ data: accessories });
  } catch (error) {
    console.error("GET /api/accessories error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách phụ kiện." },
      { status: 500 }
    );
  }
}
