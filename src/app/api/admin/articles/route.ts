import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const createArticleSchema = z.object({
  title: z.string().trim().min(5, "Tiêu đề tối thiểu 5 ký tự").max(220),
  slug: z.string().trim().max(220).optional(),
  excerpt: z.string().trim().min(10, "Mô tả ngắn tối thiểu 10 ký tự").max(500),
  content: z.string().trim().min(20, "Nội dung bài viết tối thiểu 20 ký tự"),
  category: z
    .enum(["ky-thuat", "so-sanh", "phu-kien", "huong-dan"])
    .default("ky-thuat"),
  coverImage: z.string().trim().max(500).optional().nullable(),
  relatedSkus: z.array(z.string().trim()).default([]),
  metaTitle: z.string().trim().max(160).optional().nullable(),
  metaDescription: z.string().trim().max(320).optional().nullable(),
  readingMinutes: z.coerce.number().int().min(1).max(60).default(5),
  isPublished: z.boolean().default(true),
});

export async function GET() {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { publishedAt: "desc" },
    });
    return NextResponse.json({ data: articles });
  } catch (error) {
    console.error("GET /api/admin/articles error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách bài viết." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu bài viết chưa hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const finalSlug = slugify(input.slug || input.title);
    if (!finalSlug) {
      return NextResponse.json(
        { error: "Không thể tạo đường dẫn URL (slug) hợp lệ." },
        { status: 400 }
      );
    }

    const created = await prisma.article.create({
      data: {
        title: input.title,
        slug: finalSlug,
        excerpt: input.excerpt,
        content: input.content,
        category: input.category,
        coverImage: input.coverImage || "/images/factory/tti-racks-stock.jpg",
        relatedSkus: input.relatedSkus.filter(Boolean),
        metaTitle: input.metaTitle || null,
        metaDescription: input.metaDescription || null,
        readingMinutes: input.readingMinutes,
        isPublished: input.isPublished,
        publishedAt: new Date(),
      },
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/articles error:", error);
    return NextResponse.json(
      { error: "Không thể tạo bài viết (kiểm tra trùng URL slug)." },
      { status: 400 }
    );
  }
}
