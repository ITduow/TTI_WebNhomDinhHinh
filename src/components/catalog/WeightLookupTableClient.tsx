"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Check,
  Printer,
  ArrowUpDown,
  Scissors,
  SlidersHorizontal,
} from "lucide-react";
import { SERIES_LIST, SERIES_MAP } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";

export interface WeightTableProfileRow {
  id: string;
  sku: string;
  slug: string;
  name: string;
  series: string;
  loadGrade: string;
  widthMm: number;
  heightMm: number;
  slotWidthMm: number;
  wallThicknessMm: number;
  weightPerMeterKg: number;
  standardLengthM: number;
  alloy: string;
  surfaceFinish: string;
}

export function WeightLookupTableClient({
  profiles,
}: {
  profiles: WeightTableProfileRow[];
}) {
  const [searchQ, setSearchQ] = useState("");
  const [seriesFilter, setSeriesFilter] = useState("ALL");
  const [slotFilter, setSlotFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState<"series" | "weight_asc" | "weight_desc">(
    "series"
  );
  const [addedSku, setAddedSku] = useState<string | null>(null);

  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    const list = profiles.filter((p) => {
      if (seriesFilter !== "ALL" && p.series !== seriesFilter) return false;
      if (slotFilter !== "ALL" && String(p.slotWidthMm) !== slotFilter)
        return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        `hệ ${p.series}`.includes(q)
      );
    });

    if (sortBy === "weight_asc") {
      return [...list].sort((a, b) => a.weightPerMeterKg - b.weightPerMeterKg);
    }
    if (sortBy === "weight_desc") {
      return [...list].sort((a, b) => b.weightPerMeterKg - a.weightPerMeterKg);
    }
    return list;
  }, [profiles, searchQ, seriesFilter, slotFilter, sortBy]);

  const handleQuickAdd = (p: WeightTableProfileRow) => {
    const cutMm = Math.round((p.standardLengthM || 6) * 1000);
    addProfileCut({
      sku: p.sku,
      name: p.name,
      series: p.series,
      slotWidthMm: p.slotWidthMm,
      cutLengthMm: cutMm,
      quantity: 1,
      weightPerMeterKg: p.weightPerMeterKg,
      standardLengthM: p.standardLengthM || 6,
      openDrawerOnAdd: false,
    });
    pushToast({
      variant: "success",
      title: `Đã thêm ${p.sku} (1 cây 6m)`,
      description: `${formatNumber(p.weightPerMeterKg * 6, 2)} kg / cây — Sẵn sàng tính cắt 1D`,
      actionLabel: "Mở bảng cắt",
      onAction: () => openDrawer(),
    });
    setAddedSku(p.sku);
    setTimeout(() => setAddedSku((cur) => (cur === p.sku ? null : cur)), 1600);
  };

  return (
    <div className="space-y-4">
      {/* Filter & Controls Toolbar */}
      <div className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-3.5 print:hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[210px] max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Tìm mã nhôm: 30x30B, 40x80H, D28, V40..."
                className="h-10 w-full rounded-lg border border-[#C8D7E8] bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#004C97] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
                aria-label="Lọc theo cỡ rãnh"
                className="h-10 rounded-lg border border-[#C8D7E8] bg-white px-2.5 text-xs font-semibold text-slate-800"
              >
                <option value="ALL">Tất cả cỡ rãnh</option>
                <option value="6">Rãnh 6mm</option>
                <option value="8">Rãnh 8mm</option>
                <option value="10">Rãnh 10mm</option>
                <option value="0">Biên dạng đặc biệt (D28/V/MĐ)</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setSortBy((prev) =>
                    prev === "series"
                      ? "weight_asc"
                      : prev === "weight_asc"
                      ? "weight_desc"
                      : "series"
                  )
                }
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#C8D7E8] bg-white px-3 text-xs font-bold text-[#002F6C] hover:border-[#004C97] cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#004C97]" />
                {sortBy === "series"
                  ? "Theo Hệ"
                  : sortBy === "weight_asc"
                  ? "Nhẹ → Nặng"
                  : "Nặng → Nhẹ"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#C8D7E8] bg-white px-3.5 text-xs font-bold text-[#002F6C] hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#004C97]" />
              In / Lưu PDF
            </button>
            <Link
              href="/bang-cat-bao-gia"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#004C97] px-3.5 text-xs font-bold text-white hover:bg-[#002F6C]"
            >
              <Scissors className="h-3.5 w-3.5" />
              Tính cắt 1D
            </Link>
          </div>
        </div>

        {/* Series Pills */}
        <div className="no-scrollbar mt-3 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <button
            type="button"
            onClick={() => setSeriesFilter("ALL")}
            className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
              seriesFilter === "ALL"
                ? "border-[#004C97] bg-[#004C97] text-white"
                : "border-[#DCE5F0] bg-white text-slate-700 hover:border-[#004C97]"
            }`}
          >
            Tất cả ({profiles.length})
          </button>
          {SERIES_LIST.map((s) => {
            const count = profiles.filter((p) => p.series === s.code).length;
            if (count === 0) return null;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => setSeriesFilter(s.code)}
                className={`shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  seriesFilter === s.code
                    ? "border-[#004C97] bg-[#004C97] text-white"
                    : "border-[#DCE5F0] bg-white text-slate-700 hover:border-[#004C97]"
                }`}
              >
                {s.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span>
          Hiển thị <strong className="font-mono text-[#002F6C]">{filtered.length}</strong> /{" "}
          {profiles.length} mã nhôm 6063-T5 (độ dài chuẩn cây nguyên 6m)
        </span>
        <span className="hidden sm:inline text-[11px] text-slate-500">
          Dung sai trọng lượng ép đùn thực tế: ±3% – ±5%
        </span>
      </div>

      {/* Responsive Engineering Lookup Table */}
      <div className="overflow-x-auto rounded-xl border border-[#DCE5F0] bg-white shadow-2xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-[#DCE5F0] bg-[#F4F8FC] text-[10px] font-extrabold uppercase tracking-wider text-[#002F6C] sm:text-[11px]">
            <tr>
              <th className="px-3 py-3 sm:px-4">Mã SKU</th>
              <th className="hidden px-3 py-3 md:table-cell">Hệ nhôm</th>
              <th className="hidden px-3 py-3 sm:table-cell">Tiết diện (mm)</th>
              <th className="hidden px-3 py-3 lg:table-cell text-center">Rãnh T</th>
              <th className="px-2.5 py-3 text-right">Dày vách</th>
              <th className="px-2.5 py-3 text-right">kg / mét</th>
              <th className="px-2.5 py-3 text-right">kg / cây 6m</th>
              <th className="px-3 py-3 text-right print:hidden">Báo giá</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF2F8]">
            {filtered.map((p) => {
              const barWeight = p.weightPerMeterKg * (p.standardLengthM || 6);
              const isAdded = addedSku === p.sku;
              const seriesMeta = SERIES_MAP.get(p.series);
              return (
                <tr key={p.id} className="hover:bg-[#F8FBFF]">
                  <td className="px-3 py-2.5 sm:px-4">
                    <Link
                      href={`/san-pham/${p.slug}`}
                      className="font-mono font-extrabold text-[#004C97] hover:underline"
                    >
                      {p.sku}
                    </Link>
                    <div className="text-[11px] text-slate-500 sm:hidden">
                      {seriesMeta?.label || `Hệ ${p.series}`} •{" "}
                      {p.slotWidthMm > 0 ? `Rãnh ${p.slotWidthMm}mm` : `${p.widthMm}×${p.heightMm}`}
                    </div>
                  </td>
                  <td className="hidden px-3 py-2.5 md:table-cell">
                    <Link
                      href={
                        seriesMeta
                          ? `/nhom-dinh-hinh/${seriesMeta.slug}`
                          : "/nhom-dinh-hinh"
                      }
                      className="rounded-md bg-[#F4F7FB] px-2 py-0.5 text-xs font-semibold text-[#002F6C] hover:bg-[#DCE7F5]"
                    >
                      {seriesMeta?.label || `Hệ ${p.series}`}
                    </Link>
                  </td>
                  <td className="hidden px-3 py-2.5 font-mono text-xs text-slate-700 sm:table-cell tabular-nums">
                    {p.widthMm} × {p.heightMm}
                  </td>
                  <td className="hidden px-3 py-2.5 text-center font-mono text-xs font-semibold text-slate-700 lg:table-cell">
                    {p.slotWidthMm > 0 ? `${p.slotWidthMm}mm` : "—"}
                  </td>
                  <td className="px-2.5 py-2.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {formatNumber(p.wallThicknessMm, 1)} mm
                  </td>
                  <td className="px-2.5 py-2.5 text-right font-mono font-bold text-[#002F6C] tabular-nums">
                    {formatNumber(p.weightPerMeterKg, 2)}
                  </td>
                  <td className="px-2.5 py-2.5 text-right font-mono font-extrabold text-[#004C97] tabular-nums">
                    {formatNumber(barWeight, 2)}
                  </td>
                  <td className="px-3 py-2.5 text-right print:hidden">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(p)}
                      className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] font-bold transition-colors cursor-pointer ${
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "border border-[#C6DCF4] bg-[#F4F8FC] text-[#004C97] hover:bg-[#004C97] hover:text-white"
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-3 w-3" /> Đã thêm
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" /> Cắt
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
