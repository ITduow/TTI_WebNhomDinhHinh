import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuoteStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as QuoteStatus | null;

    const quotes = await prisma.quoteRequest.findMany({
      where:
        status && ["NEW", "QUOTED", "WON", "CANCELLED"].includes(status)
          ? { status }
          : undefined,
      include: {
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ data: quotes });
  } catch (error) {
    console.error("GET /api/admin/quotes error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách yêu cầu báo giá." },
      { status: 500 }
    );
  }
}
