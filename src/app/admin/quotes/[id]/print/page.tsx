import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { COMPANY_INFO } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import { optimizeCuttingStock } from "@/lib/cut-optimizer";
import { TtiLogo } from "@/components/brand/TtiLogo";
import { PrintToolbar } from "@/components/admin/PrintToolbar";

export const dynamic = "force-dynamic";

interface PrintPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ type?: string; kerf?: string }>;
}

export default async function AdminQuotePrintPage({
  params,
  searchParams,
}: PrintPageProps) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const sp = await searchParams;
  const mode = sp.type === "workshop" ? "workshop" : "quote";
  const kerfMm = 5;

  const quote = await prisma.quoteRequest.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!quote) notFound();

  const subtotal = quote.items.reduce((s, it) => s + (it.lineTotalVnd || 0), 0);
  const afterDiscount = Math.max(0, subtotal - (quote.discountVnd || 0));
  const vatAmount = Math.round((afterDiscount * (quote.vatRate ?? 8)) / 100);
  const grandTotal =
    quote.grandTotalVnd > 0
      ? quote.grandTotalVnd
      : afterDiscount + vatAmount + (quote.shippingFeeVnd || 0);

  const profileItems = quote.items.filter((i) => i.itemType === "PROFILE");
  const workshopPlans = optimizeCuttingStock(
    profileItems.map((i) => ({
      sku: i.profileSku,
      name: i.profileName || undefined,
      cutLengthMm: i.cutLengthMm,
      quantity: i.quantity,
      weightPerMeterKg:
        i.totalMeters > 0 ? i.estimatedWeightKg / i.totalMeters : 0,
      standardLengthM: 6,
    })),
    kerfMm
  );

  return (
    <div className="min-h-screen bg-slate-200 print:bg-white">
      <PrintToolbar quoteId={quote.id} mode={mode} />

      <div className="overflow-x-auto px-2 py-4 sm:px-4 sm:py-6 print:overflow-visible print:p-0">
        <div className="mx-auto min-w-[700px] max-w-[210mm] bg-white p-6 shadow-lg sm:p-8 print:my-0 print:min-w-0 print:max-w-none print:p-4 print:shadow-none">
        {/* Formal TTI Company Letterhead */}
        <div className="flex items-start justify-between gap-6 border-b-2 border-[#004C97] pb-5">
          <div className="flex items-start gap-4">
            <TtiLogo variant="light" className="h-14 w-auto shrink-0" />
            <div className="text-xs leading-relaxed text-slate-700">
              <div className="text-sm font-extrabold text-[#004C97]">
                {COMPANY_INFO.name}
              </div>
              <div>
                <strong>MST:</strong> {COMPANY_INFO.taxCode}
              </div>
              <div>{COMPANY_INFO.address}</div>
              <div>
                <strong>Hotline/Zalo:</strong> {COMPANY_INFO.hotlines[0].phone} (
                {COMPANY_INFO.hotlines[0].label}) |{" "}
                {COMPANY_INFO.hotlines[1].phone} (
                {COMPANY_INFO.hotlines[1].label})
              </div>
              <div>
                <strong>Email:</strong> {COMPANY_INFO.quoteEmail}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-lg font-extrabold uppercase text-[#002F6C]">
              {mode === "workshop"
                ? "LỆNH CẮT XƯỞNG NHÔM"
                : "BẢNG BÁO GIÁ B2B"}
            </div>
            <div className="mt-1 font-mono text-sm font-bold text-[#004C97]">
              Số: {quote.quoteCode}
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              Ngày lập: {new Date().toLocaleDateString("vi-VN")}
            </div>
          </div>
        </div>

        {/* Customer Info */}
        <div className="mt-5 grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="space-y-1">
            <div>
              <span className="text-slate-500">Kính gửi:</span>{" "}
              <strong className="text-slate-900">
                {quote.companyName || quote.customerName}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Người liên hệ:</span>{" "}
              <strong>{quote.customerName}</strong>
            </div>
            <div>
              <span className="text-slate-500">Điện thoại / Zalo:</span>{" "}
              <span className="font-mono font-bold">{quote.phone}</span>
            </div>
          </div>
          <div className="space-y-1">
            <div>
              <span className="text-slate-500">Email:</span>{" "}
              {quote.email || "—"}
            </div>
            <div>
              <span className="text-slate-500">Địa chỉ giao hàng:</span>{" "}
              {quote.shippingAddress || "Nhận tại kho Biên Hòa"}
            </div>
            <div>
              <span className="text-slate-500">Phụ trách báo giá:</span>{" "}
              <strong>{quote.quotedBy || "Mrs. Châu (0879 176 529)"}</strong>
            </div>
          </div>
        </div>

        {mode === "quote" ? (
          /* OFFICIAL B2B QUOTATION TABLE */
          <div className="mt-6">
            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-[#002F6C] text-white">
                  <th className="border border-slate-300 px-2 py-2 text-center">
                    STT
                  </th>
                  <th className="border border-slate-300 px-2.5 py-2 text-left">
                    Mã hàng / Quy cách kỹ thuật
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    SL / Mét
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    Đơn giá (VNĐ)
                  </th>
                  <th className="border border-slate-300 px-2 py-2 text-right">
                    Phí gia công
                  </th>
                  <th className="border border-slate-300 px-2.5 py-2 text-right">
                    Thành tiền (VNĐ)
                  </th>
                </tr>
              </thead>
              <tbody>
                {quote.items.map((item, idx) => {
                  const isProfile = item.itemType === "PROFILE";
                  const unitLabel =
                    !isProfile
                      ? item.unit
                      : item.pricingMode === "PER_KG"
                      ? "kg"
                      : item.pricingMode === "PER_UNIT"
                      ? "đoạn"
                      : "m";
                  return (
                    <tr key={item.id}>
                      <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-2">
                        <div className="font-bold text-slate-900">
                          [{item.profileSku}] {item.profileName}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          {isProfile
                            ? `Cắt dài ${item.cutLengthMm}mm × ${item.quantity} đoạn (${formatNumber(item.totalMeters, 2)} m • ~${formatNumber(item.estimatedWeightKg, 2)} kg)`
                            : `Phụ kiện đồng bộ`}
                          {item.machiningNote
                            ? ` | Gia công: ${item.machiningNote}`
                            : ""}
                        </div>
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-right font-mono">
                        {isProfile
                          ? item.pricingMode === "PER_KG"
                            ? `${formatNumber(item.estimatedWeightKg, 2)} kg`
                            : `${formatNumber(item.totalMeters, 2)} m`
                          : `${item.quantity} ${item.unit}`}
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-right font-mono">
                        {formatNumber(item.unitPriceVnd, 0)}/{unitLabel}
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-right font-mono">
                        {item.machiningFeeVnd > 0
                          ? formatNumber(item.machiningFeeVnd, 0)
                          : "—"}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-2 text-right font-mono font-bold">
                        {formatNumber(item.lineTotalVnd, 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="mt-4 flex justify-end">
              <div className="w-80 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Cộng tiền hàng:</span>
                  <span className="font-mono font-bold">
                    {formatNumber(subtotal, 0)} VNĐ
                  </span>
                </div>
                {quote.discountVnd > 0 && (
                  <div className="flex justify-between">
                    <span>Chiết khấu:</span>
                    <span className="font-mono font-bold">
                      -{formatNumber(quote.discountVnd, 0)} VNĐ
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Thuế GTGT (VAT {quote.vatRate}%):</span>
                  <span className="font-mono font-bold">
                    {formatNumber(vatAmount, 0)} VNĐ
                  </span>
                </div>
                {quote.shippingFeeVnd > 0 && (
                  <div className="flex justify-between">
                    <span>Phí vận chuyển:</span>
                    <span className="font-mono font-bold">
                      {formatNumber(quote.shippingFeeVnd, 0)} VNĐ
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t-2 border-[#004C97] pt-2 text-sm font-extrabold text-[#004C97]">
                  <span>TỔNG THANH TOÁN:</span>
                  <span className="font-mono">
                    {formatNumber(grandTotal, 0)} VNĐ
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-6 text-xs">
              <div className="rounded border border-slate-200 p-3 text-slate-600">
                <div className="font-bold text-slate-800">
                  Điều khoản báo giá:
                </div>
                <ul className="mt-1 list-disc pl-4 space-y-0.5">
                  <li>Hiệu lực báo giá: 07 ngày kể từ ngày phát hành.</li>
                  <li>Vật liệu: Nhôm hợp kim 6063-T5, bề mặt Anode mờ bạc.</li>
                  <li>Dung sai cắt tiêu chuẩn: ±0.5mm.</li>
                  <li>Xuất hóa đơn điện tử VAT qua {COMPANY_INFO.invoiceEmail}.</li>
                </ul>
              </div>
              <div className="text-center">
                <div className="font-bold uppercase text-slate-800">
                  ĐẠI DIỆN {COMPANY_INFO.shortName}
                </div>
                <div className="mt-14 font-bold text-[#004C97]">
                  {quote.quotedBy || "Phòng Kinh Doanh B2B"}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* WORKSHOP CUT SHEET WITH 1D VISUAL NESTING */
          <div className="mt-6 space-y-6">
            <div>
              <h2 className="mb-2 text-sm font-extrabold uppercase text-[#002F6C]">
                1. Danh sách chi tiết cắt &amp; Gia công khoan / taro
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="border border-slate-300 px-2 py-2 text-center">
                      STT
                    </th>
                    <th className="border border-slate-300 px-2.5 py-2 text-left">
                      Mã Nhôm / Phụ kiện
                    </th>
                    <th className="border border-slate-300 px-2.5 py-2 text-right">
                      Chiều dài cắt (mm)
                    </th>
                    <th className="border border-slate-300 px-2 py-2 text-right">
                      SL
                    </th>
                    <th className="border border-slate-300 px-2.5 py-2 text-left">
                      Yêu cầu gia công / Kiểm tra
                    </th>
                    <th className="border border-slate-300 px-2 py-2 text-center">
                      QC
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {quote.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-2 font-mono font-bold text-[#004C97]">
                        {item.profileSku}{" "}
                        <span className="font-sans font-normal text-slate-600">
                          {item.profileName}
                        </span>
                      </td>
                      <td className="border border-slate-300 px-2.5 py-2 text-right font-mono text-sm font-extrabold">
                        {item.itemType === "PROFILE"
                          ? `${item.cutLengthMm} mm`
                          : "Phụ kiện"}
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-right font-mono text-sm font-extrabold">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-2 font-semibold text-slate-900">
                        {item.machiningNote || "Cắt vuông 90°"}
                      </td>
                      <td className="border border-slate-300 px-2 py-2 text-center">
                        ☐
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {workshopPlans.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-extrabold uppercase text-[#002F6C]">
                  2. Sơ đồ tối ưu cắt cây nguyên 6m (Mạch cắt {kerfMm}mm)
                </h2>
                <div className="space-y-4">
                  {workshopPlans.map((plan) => (
                    <div
                      key={plan.sku}
                      className="rounded-lg border border-slate-300 p-3"
                    >
                      <div className="mb-2 flex items-center justify-between text-xs font-bold">
                        <span className="font-mono text-sm text-[#004C97]">
                          Mã {plan.sku} — Cần xuất kho: {plan.totalBars} cây 6m
                        </span>
                        <span className="font-mono text-slate-600">
                          Hiệu suất phôi: {plan.overallEfficiencyPct}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        {plan.bars.map((bar) => (
                          <div key={bar.barIndex} className="text-[11px]">
                            <div className="flex justify-between font-mono">
                              <strong>Cây #{bar.barIndex}:</strong>
                              <span>
                                [{bar.cuts.join(" + ")}] mm • Dư {bar.leftoverMm}mm
                              </span>
                            </div>
                            <div className="mt-1 flex h-5 w-full overflow-hidden rounded border border-slate-400 bg-white">
                              {bar.cuts.map((c, idx) => (
                                <div
                                  key={idx}
                                  style={{
                                    width: `${(c / bar.standardLengthMm) * 100}%`,
                                  }}
                                  className={`flex items-center justify-center border-r-2 border-white font-mono text-[9px] font-bold text-white ${
                                    idx % 2 === 0 ? "bg-[#004C97]" : "bg-[#1B75D0]"
                                  }`}
                                >
                                  {c}
                                </div>
                              ))}
                              {bar.leftoverMm > 0 && (
                                <div
                                  style={{
                                    width: `${(bar.leftoverMm / bar.standardLengthMm) * 100}%`,
                                    backgroundImage:
                                      bar.leftoverMm >= 1000
                                        ? "repeating-linear-gradient(-45deg, #FEE2E2, #FEE2E2 6px, #FECACA 6px, #FECACA 12px)"
                                        : "repeating-linear-gradient(-45deg, #FEF3C7, #FEF3C7 6px, #FDE68A 6px, #FDE68A 12px)",
                                  }}
                                  className={`flex flex-1 items-center justify-center border-l font-mono text-[9px] font-extrabold ${
                                    bar.leftoverMm >= 1000
                                      ? "border-red-400 text-red-800"
                                      : "border-amber-400 text-amber-900"
                                  }`}
                                >
                                  {bar.leftoverMm >= 500 ? `Dư ${bar.leftoverMm}` : ""}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
