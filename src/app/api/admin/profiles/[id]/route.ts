import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { aluminumProfileSchema } from "@/lib/validators";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = aluminumProfileSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cập nhật không hợp lệ.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { accessoryIds, ...updateData } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (accessoryIds !== undefined) {
        await tx.profileAccessory.deleteMany({ where: { profileId: id } });
        if (accessoryIds.length > 0) {
          await tx.profileAccessory.createMany({
            data: accessoryIds.map((accessoryId) => ({
              profileId: id,
              accessoryId,
            })),
            skipDuplicates: true,
          });
        }
      }

      return tx.aluminumProfile.update({
        where: { id },
        data: updateData,
        include: {
          accessories: { select: { accessoryId: true } },
        },
      });
    });

    return NextResponse.json({
      data: {
        ...updated,
        accessoryIds: updated.accessories.map((a) => a.accessoryId),
      },
    });
  } catch (error: unknown) {
    console.error("PATCH /api/admin/profiles/[id] error:", error);
    const prismaErr = error as { code?: string };
    if (prismaErr?.code === "P2002") {
      return NextResponse.json(
        { error: "Mã SKU hoặc Slug bị trùng lặp." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Không thể cập nhật mã nhôm." },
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
    await prisma.aluminumProfile.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/admin/profiles/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa mã nhôm." },
      { status: 500 }
    );
  }
}
