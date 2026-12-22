import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { accessorySchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    const accessories = await prisma.accessory.findMany({
      orderBy: [{ category: "asc" }, { sku: "asc" }],
    });
    return NextResponse.json({ data: accessories });
  } catch (error) {
    console.error("GET /api/admin/accessories error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách phụ kiện." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawSlug = body.slug || slugify(body.name || body.sku || "");
    const parsed = accessorySchema.safeParse({ ...body, slug: rawSlug });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu phụ kiện không hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const created = await prisma.accessory.create({
      data: parsed.data,
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error: unknown) {
    console.error("POST /api/admin/accessories error:", error);
    const prismaErr = error as { code?: string };
    if (prismaErr?.code === "P2002") {
      return NextResponse.json(
        { error: "Mã SKU hoặc Slug phụ kiện đã tồn tại." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Không thể tạo mới phụ kiện." },
      { status: 500 }
    );
  }
}
