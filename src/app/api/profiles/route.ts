import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const series = searchParams.get("series")?.trim();
    const slot = searchParams.get("slot")?.trim();
    const grade = searchParams.get("grade")?.trim();
    const featured = searchParams.get("featured");

    const where: Prisma.AluminumProfileWhereInput = { isActive: true };

    if (series) {
      where.series = series;
    }
    if (slot && !Number.isNaN(Number(slot))) {
      where.slotWidthMm = Number(slot);
    }
    if (grade) {
      where.loadGrade = grade;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (q) {
      where.OR = [
        { sku: { contains: q, mode: "insensitive" } },
        { name: { contains: q, mode: "insensitive" } },
        { series: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const profiles = await prisma.aluminumProfile.findMany({
      where,
      orderBy: [{ series: "asc" }, { widthMm: "asc" }, { heightMm: "asc" }, { sku: "asc" }],
    });

    return NextResponse.json({ data: profiles });
  } catch (error) {
    console.error("GET /api/profiles error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách nhôm định hình." },
      { status: 500 }
    );
  }
}
