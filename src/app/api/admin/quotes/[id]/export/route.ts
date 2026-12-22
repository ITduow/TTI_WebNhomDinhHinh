import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function csvCell(val: string | number | null | undefined): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const quote = await prisma.quoteRequest.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!quote) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn báo giá." },
        { status: 404 }
      );
    }

    const lines: string[] = [
      ["Ma don", quote.quoteCode, "Khach hang", quote.customerName].map(csvCell).join(","),
      ["Cong ty", quote.companyName || "", "SDT/Zalo", quote.phone].map(csvCell).join(","),
      ["Email", quote.email || "", "Dia chi giao", quote.shippingAddress || ""].map(csvCell).join(","),
      ["Ghi chu", quote.note || "", "Trang thai", quote.status].map(csvCell).join(","),
      "",
      [
        "STT",
        "Loai",
        "Ma SKU",
        "Ten san pham",
        "Chieu dai cat (mm)",
        "So luong",
        "Don vi",
        "Tong met (m)",
        "Uoc luong cay 6m",
        "Trong luong uoc tinh (kg)",
        "Yeu cau gia cong / Ghi chu",
      ]
        .map(csvCell)
        .join(","),
    ];

    quote.items.forEach((item, index) => {
      const bars6m =
        item.itemType === "PROFILE" && item.totalMeters > 0
          ? Math.ceil(item.totalMeters / 6)
          : 0;
      lines.push(
        [
          index + 1,
          item.itemType === "PROFILE" ? "Nhom dinh hinh" : "Phu kien",
          item.profileSku,
          item.profileName || "",
          item.itemType === "PROFILE" ? item.cutLengthMm : "",
          item.quantity,
          item.unit,
          item.totalMeters,
          bars6m || "",
          item.estimatedWeightKg,
          item.machiningNote || "",
        ]
          .map(csvCell)
          .join(",")
      );
    });

    lines.push(
      [
        "",
        "",
        "",
        "TONG CONG",
        "",
        "",
        "",
        quote.totalMeters,
        "",
        quote.estimatedWeightKg,
        "Chua tinh hao hut mach cat 3-5mm",
      ]
        .map(csvCell)
        .join(",")
    );

    // UTF-8 BOM để Microsoft Excel hiển thị tiếng Việt không bị lỗi font
    const csvContent = "\uFEFF" + lines.join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="BangCat_${quote.quoteCode}.csv"`,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/quotes/[id]/export error:", error);
    return NextResponse.json(
      { error: "Không thể xuất file CSV." },
      { status: 500 }
    );
  }
}
