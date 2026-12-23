import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SERIES_LIST } from "@/lib/constants";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/nhom-dinh-hinh`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/phu-kien`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/bang-cat-bao-gia`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/bang-tra-trong-luong`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/kien-thuc`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/gioi-thieu`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/lien-he`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...SERIES_LIST.map((s) => ({
      url: `${baseUrl}/nhom-dinh-hinh/${s.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
  ];

  try {
    const [profiles, accessories, articles] = await Promise.all([
      prisma.aluminumProfile.findMany({
        where: { isActive: true },
        select: {
          slug: true,
          updatedAt: true,
          images: true,
          crossSectionImage: true,
        },
        orderBy: [{ series: "asc" }, { sku: "asc" }],
      }),
      prisma.accessory.findMany({
        where: { isActive: true },
        select: {
          slug: true,
          updatedAt: true,
          image: true,
        },
        orderBy: [{ category: "asc" }, { sku: "asc" }],
      }),
      prisma.article.findMany({
        where: { isPublished: true },
        select: {
          slug: true,
          updatedAt: true,
          coverImage: true,
        },
        orderBy: { publishedAt: "desc" },
      }),
    ]);

    const productRoutes: MetadataRoute.Sitemap = profiles.map((p) => {
      const imageUrls = Array.from(
        new Set(
          [...(p.images || []), p.crossSectionImage]
            .filter((img): img is string => Boolean(img))
            .map((img) => toAbsoluteUrl(img))
        )
      );

      return {
        url: `${baseUrl}/san-pham/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
        ...(imageUrls.length > 0 ? { images: imageUrls } : {}),
      };
    });

    const accessoryRoutes: MetadataRoute.Sitemap = accessories.map((a) => ({
      url: `${baseUrl}/phu-kien/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "monthly",
      priority: 0.75,
      ...(a.image ? { images: [toAbsoluteUrl(a.image)] } : {}),
    }));

    const articleRoutes: MetadataRoute.Sitemap = articles.map((art) => ({
      url: `${baseUrl}/kien-thuc/${art.slug}`,
      lastModified: art.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
      ...(art.coverImage ? { images: [toAbsoluteUrl(art.coverImage)] } : {}),
    }));

    return [
      ...staticRoutes,
      ...productRoutes,
      ...accessoryRoutes,
      ...articleRoutes,
    ];
  } catch {
    return staticRoutes;
  }
}
