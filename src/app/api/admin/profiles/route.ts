import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aluminumProfileSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    const profiles = await prisma.aluminumProfile.findMany({
      orderBy: [{ series: "asc" }, { sku: "asc" }],
      include: {
        accessories: {
          select: { accessoryId: true },
        },
      },
    });
    return NextResponse.json({
      data: profiles.map((p) => ({
        ...p,
        accessoryIds: p.accessories.map((a) => a.accessoryId),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/profiles error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách nhôm." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawSlug = body.slug || slugify(`nhom-dinh-hinh-${body.sku || ""}`);
    const parsed = aluminumProfileSchema.safeParse({ ...body, slug: rawSlug });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu nhôm định hình không hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { accessoryIds, ...profileData } = parsed.data;

    const created = await prisma.aluminumProfile.create({
      data: {
        ...profileData,
        accessories:
          accessoryIds && accessoryIds.length > 0
            ? {
                create: accessoryIds.map((accessoryId) => ({ accessoryId })),
              }
            : undefined,
      },
      include: {
        accessories: { select: { accessoryId: true } },
      },
    });

    return NextResponse.json(
      {
        data: {
          ...created,
          accessoryIds: created.accessories.map((a) => a.accessoryId),
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/admin/profiles error:", error);
    const prismaErr = error as { code?: string };
    if (prismaErr?.code === "P2002") {
      return NextResponse.json(
        { error: "Mã SKU hoặc đường dẫn Slug đã tồn tại." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Không thể tạo mới thanh nhôm." },
      { status: 500 }
    );
  }
}
