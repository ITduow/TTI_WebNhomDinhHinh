import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function getFeaturedProfiles(limit = 8) {
  try {
    return await prisma.aluminumProfile.findMany({
      where: { isFeatured: true },
      take: limit,
      orderBy: [{ series: "asc" }, { widthMm: "asc" }, { sku: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function getProfilesFiltered(filters: {
  series?: string;
  slot?: number;
  grade?: string;
  q?: string;
}) {
  try {
    const where: Prisma.AluminumProfileWhereInput = {};
    if (filters.series) where.series = filters.series;
    if (filters.slot && !Number.isNaN(filters.slot)) {
      where.slotWidthMm = filters.slot;
    }
    if (filters.grade) where.loadGrade = filters.grade;
    if (filters.q) {
      where.OR = [
        { sku: { contains: filters.q, mode: "insensitive" } },
        { name: { contains: filters.q, mode: "insensitive" } },
        { description: { contains: filters.q, mode: "insensitive" } },
      ];
    }

    return await prisma.aluminumProfile.findMany({
      where,
      orderBy: [{ series: "asc" }, { widthMm: "asc" }, { heightMm: "asc" }, { sku: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function getAllProfilesLight() {
  try {
    return await prisma.aluminumProfile.findMany({
      orderBy: [{ series: "asc" }, { widthMm: "asc" }, { sku: "asc" }],
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        series: true,
        slotWidthMm: true,
        weightPerMeterKg: true,
        standardLengthM: true,
      },
    });
  } catch {
    return [];
  }
}

export async function getProfileBySlug(slug: string) {
  try {
    return await prisma.aluminumProfile.findUnique({
      where: { slug },
      include: {
        accessories: {
          include: {
            accessory: true,
          },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function getAccessoriesFiltered(filters: {
  category?: string;
  series?: string;
  slot?: number;
  q?: string;
  limit?: number;
}) {
  try {
    const where: Prisma.AccessoryWhereInput = {};
    if (filters.category) where.category = filters.category;
    if (filters.series) where.compatibleSeries = { has: filters.series };
    if (filters.slot && !Number.isNaN(filters.slot)) {
      where.compatibleSlotWidthMm = filters.slot;
    }
    if (filters.q) {
      where.OR = [
        { sku: { contains: filters.q, mode: "insensitive" } },
        { name: { contains: filters.q, mode: "insensitive" } },
        { material: { contains: filters.q, mode: "insensitive" } },
      ];
    }

    return await prisma.accessory.findMany({
      where,
      take: filters.limit,
      orderBy: [{ category: "asc" }, { sku: "asc" }],
    });
  } catch {
    return [];
  }
}
