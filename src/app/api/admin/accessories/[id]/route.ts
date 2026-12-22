import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { accessorySchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = accessorySchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cập nhật phụ kiện không hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.accessory.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("PATCH /api/admin/accessories/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật phụ kiện." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.accessory.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/accessories/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa phụ kiện." },
      { status: 500 }
    );
  }
}
