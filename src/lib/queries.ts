import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function getFeaturedProfiles(limit = 8) {
  try {
    return await prisma.aluminumProfile.findMany({
      where: { isFeatured: true, isActive: true },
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
    const where: Prisma.AluminumProfileWhereInput = { isActive: true };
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
      where: { isActive: true },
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
    return await prisma.aluminumProfile.findFirst({
      where: { slug, isActive: true },
      include: {
        accessories: {
          where: {
            accessory: { isActive: true },
          },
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

export async function getRelatedProfilesInSeries(
  series: string,
  excludeId: string,
  targetWeightKg: number,
  limit = 6
) {
  try {
    const candidates = await prisma.aluminumProfile.findMany({
      where: {
        series,
        id: { not: excludeId },
        isActive: true,
      },
      orderBy: [{ widthMm: "asc" }, { heightMm: "asc" }, { sku: "asc" }],
    });

    // Prioritize profiles closest in weight/section size to help engineers compare alternatives
    const sorted = [...candidates].sort((a, b) => {
      const diffA = Math.abs(a.weightPerMeterKg - targetWeightKg);
      const diffB = Math.abs(b.weightPerMeterKg - targetWeightKg);
      if (diffA !== diffB) return diffA - diffB;
      return a.sku.localeCompare(b.sku);
    });

    if (sorted.length >= limit) {
      return sorted.slice(0, limit);
    }

    // If series has few items (e.g., Hệ 45 has 1 item, Hệ 50 has 2 items), backfill with featured/nearby profiles
    const existingIds = new Set([excludeId, ...sorted.map((p) => p.id)]);
    const fallback = await prisma.aluminumProfile.findMany({
      where: {
        id: { notIn: Array.from(existingIds) },
        isFeatured: true,
        isActive: true,
      },
      take: limit - sorted.length,
      orderBy: [{ series: "asc" }, { sku: "asc" }],
    });

    return [...sorted, ...fallback];
  } catch {
    return [];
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
    const where: Prisma.AccessoryWhereInput = { isActive: true };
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

export async function getAccessoryBySlug(slug: string) {
  try {
    const accessory = await prisma.accessory.findFirst({
      where: { slug, isActive: true },
      include: {
        profiles: {
          where: { profile: { isActive: true } },
          include: {
            profile: true,
          },
          orderBy: { profile: { sku: "asc" } },
        },
      },
    });
    if (!accessory) return null;

    const relatedAccessories = await prisma.accessory.findMany({
      where: {
        isActive: true,
        category: accessory.category,
        id: { not: accessory.id },
      },
      take: 4,
      orderBy: { sku: "asc" },
    });

    return {
      accessory,
      compatibleProfiles: accessory.profiles.map((p) => p.profile),
      relatedAccessories,
    };
  } catch {
    return null;
  }
}

export async function getAllActiveProfilesForWeightTable() {
  try {
    return await prisma.aluminumProfile.findMany({
      where: { isActive: true },
      select: {
        id: true,
        sku: true,
        slug: true,
        name: true,
        series: true,
        loadGrade: true,
        widthMm: true,
        heightMm: true,
        slotWidthMm: true,
        wallThicknessMm: true,
        weightPerMeterKg: true,
        standardLengthM: true,
        alloy: true,
        surfaceFinish: true,
      },
      orderBy: [{ series: "asc" }, { weightPerMeterKg: "asc" }, { sku: "asc" }],
    });
  } catch {
    return [];
  }
}

export async function getPublishedArticles(category?: string) {
  try {
    return await prisma.article.findMany({
      where: {
        isPublished: true,
        ...(category ? { category } : {}),
      },
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    return [];
  }
}

export async function getArticleBySlug(slug: string) {
  try {
    const article = await prisma.article.findFirst({
      where: { slug, isPublished: true },
    });
    if (!article) return null;

    const [relatedProfiles, otherArticles] = await Promise.all([
      article.relatedSkus.length > 0
        ? prisma.aluminumProfile.findMany({
            where: {
              isActive: true,
              sku: { in: article.relatedSkus },
            },
            orderBy: { sku: "asc" },
          })
        : Promise.resolve([]),
      prisma.article.findMany({
        where: { isPublished: true, id: { not: article.id } },
        take: 4,
        orderBy: { publishedAt: "desc" },
      }),
    ]);

    return { article, relatedProfiles, otherArticles };
  } catch {
    return null;
  }
}
