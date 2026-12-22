import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const profile = await prisma.aluminumProfile.findUnique({
      where: { slug },
      include: {
        accessories: {
          include: {
            accessory: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Không tìm thấy mã nhôm định hình." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      data: {
        ...profile,
        compatibleAccessories: profile.accessories.map((pa) => pa.accessory),
      },
    });
  } catch (error) {
    console.error("GET /api/profiles/[slug] error:", error);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi truy vấn sản phẩm." },
      { status: 500 }
    );
  }
}
