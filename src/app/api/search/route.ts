import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQ = searchParams.get("q")?.trim() || "";

    if (!rawQ) {
      const featured = await prisma.aluminumProfile.findMany({
        where: { isFeatured: true, isActive: true },
        take: 6,
        orderBy: { series: "asc" },
        select: {
          id: true,
          sku: true,
          slug: true,
          name: true,
          series: true,
          slotWidthMm: true,
          weightPerMeterKg: true,
          images: true,
        },
      });
      return NextResponse.json({ profiles: featured, accessories: [] });
    }

    // Hỗ trợ gõ "rãnh 8", "ranh 6", "rãnh 10", "hệ 30", "30x30", "45x45"
    const normalized = rawQ
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    const slotMatch = normalized.match(/ranh\s*(\d+)/);
    const seriesMatch = normalized.match(/he\s*(\d+)/);

    const slotFilter = slotMatch ? Number(slotMatch[1]) : undefined;
    const seriesFilter = seriesMatch ? seriesMatch[1] : undefined;

    const [profiles, accessories] = await Promise.all([
      prisma.aluminumProfile.findMany({
        where: {
          isActive: true,
          ...(slotFilter
            ? { slotWidthMm: slotFilter }
            : seriesFilter
            ? { series: seriesFilter }
            : {
                OR: [
                  { sku: { contains: rawQ, mode: "insensitive" } },
                  { name: { contains: rawQ, mode: "insensitive" } },
                  { series: { equals: rawQ } },
                  { loadGrade: { equals: rawQ, mode: "insensitive" } },
                ],
              }),
        },
        take: 8,
        orderBy: [{ isFeatured: "desc" }, { series: "asc" }, { sku: "asc" }],
        select: {
          id: true,
          sku: true,
          slug: true,
          name: true,
          series: true,
          slotWidthMm: true,
          weightPerMeterKg: true,
          wallThicknessMm: true,
          images: true,
        },
      }),
      prisma.accessory.findMany({
        where: {
          isActive: true,
          ...(slotFilter
            ? { compatibleSlotWidthMm: slotFilter }
            : {
                OR: [
                  { sku: { contains: rawQ, mode: "insensitive" } },
                  { name: { contains: rawQ, mode: "insensitive" } },
                  { category: { contains: normalized, mode: "insensitive" } },
                ],
              }),
        },
        take: 4,
        orderBy: { name: "asc" },
        select: {
          id: true,
          sku: true,
          slug: true,
          name: true,
          category: true,
          unit: true,
          compatibleSeries: true,
        },
      }),
    ]);

    return NextResponse.json({ profiles, accessories });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json({ profiles: [], accessories: [] });
  }
}
