import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

const updateArticleSchema = z.object({
  title: z.string().trim().min(5).max(220).optional(),
  slug: z.string().trim().max(220).optional(),
  excerpt: z.string().trim().min(10).max(500).optional(),
  content: z.string().trim().min(20).optional(),
  category: z.enum(["ky-thuat", "so-sanh", "phu-kien", "huong-dan"]).optional(),
  coverImage: z.string().trim().max(500).optional().nullable(),
  relatedSkus: z.array(z.string().trim()).optional(),
  metaTitle: z.string().trim().max(160).optional().nullable(),
  metaDescription: z.string().trim().max(320).optional().nullable(),
  readingMinutes: z.coerce.number().int().min(1).max(60).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateArticleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cập nhật bài viết chưa hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const data: Record<string, unknown> = { ...input };
    if (input.slug !== undefined) {
      data.slug = slugify(input.slug || input.title || "");
    }
    if (input.relatedSkus !== undefined) {
      data.relatedSkus = input.relatedSkus.filter(Boolean);
    }

    const updated = await prisma.article.update({
      where: { id },
      data,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("PATCH /api/admin/articles/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật bài viết." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.article.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/articles/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa bài viết." },
      { status: 500 }
    );
  }
}
