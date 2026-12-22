"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Filter, RotateCcw, Search, ChevronDown } from "lucide-react";
import { LOAD_GRADES, SERIES_LIST, SLOT_WIDTHS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function CatalogFilters({ lockedSeries }: { lockedSeries?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeSeries = lockedSeries || searchParams.get("series") || "";
  const activeSlot = searchParams.get("slot") || "";
  const activeGrade = searchParams.get("grade") || "";
  const activeQ = searchParams.get("q") || "";

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    const basePath =
      lockedSeries && key === "series" ? "/nhom-dinh-hinh" : pathname;
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  const resetAll = () => {
    router.push(lockedSeries ? pathname : "/nhom-dinh-hinh");
  };

  const activeExtraCount =
    (!lockedSeries && activeSeries ? 1 : 0) +
    (activeSlot ? 1 : 0) +
    (activeGrade ? 1 : 0);

  const hasFilters = Boolean(activeExtraCount > 0 || activeQ);

  return (
    <div className="rounded-xl border border-[#DCE5F0] bg-white p-3.5 shadow-2xs sm:p-4">
      {/* Desktop Header */}
      <div className="hidden flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 md:flex">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
          <Filter className="h-3.5 w-3.5 text-[#004C97]" />
          Bộ lọc thông số kỹ thuật
        </div>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetAll}
            className="h-7 px-2 text-xs text-slate-600"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xóa bộ lọc
          </Button>
        )}
      </div>

      {/* Mobile Compact Search + Collapsible Filter Trigger (< md) */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647082]" />
          <input
            type="text"
            defaultValue={activeQ}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                updateQuery("q", (e.target as HTMLInputElement).value.trim());
              }
            }}
            onBlur={(e) => {
              const v = e.target.value.trim();
              if (v !== activeQ) updateQuery("q", v);
            }}
            placeholder="Tìm mã SKU (30x30B, 40x80...)"
            className="h-10.5 w-full rounded-lg border border-[#C8D7E8] bg-[#F4F7FB] pl-9 pr-3 text-base text-[#0F1E33] focus:border-[#004C97] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A6ED1]/15"
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className={`inline-flex h-10.5 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition-colors cursor-pointer ${
            mobileFiltersOpen || activeExtraCount > 0
              ? "border-[#004C97] bg-[#E6F0FA] text-[#004C97]"
              : "border-[#C8D7E8] bg-white text-[#002F6C]"
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          <span>Lọc{activeExtraCount > 0 ? ` (${activeExtraCount})` : ""}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${
              mobileFiltersOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Filter Controls Grid (Always open on >= md; collapsible on < md) */}
      <div
        className={`${
          mobileFiltersOpen ? "mt-3.5 grid border-t border-slate-100 pt-3.5" : "hidden"
        } gap-3.5 md:mt-3.5 md:grid md:grid-cols-4 md:gap-4`}
      >
        {/* Desktop Search Box */}
        <div className="hidden md:block">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Tìm theo mã SKU
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              defaultValue={activeQ}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  updateQuery("q", (e.target as HTMLInputElement).value.trim());
                }
              }}
              onBlur={(e) => {
                const v = e.target.value.trim();
                if (v !== activeQ) updateQuery("q", v);
              }}
              placeholder="VD: 30x30B, 40x80..."
              className="h-9.5 w-full rounded-lg border border-slate-300 bg-slate-50/50 pl-8 pr-2.5 text-xs text-slate-900 focus:border-[#004C97] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Hệ nhôm định hình
          </label>
          <select
            value={activeSeries}
            onChange={(e) => updateQuery("series", e.target.value)}
            className="h-10.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base font-semibold text-slate-800 focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15 md:h-9.5 md:text-xs"
          >
            <option value="">Tất cả hệ nhôm</option>
            {SERIES_LIST.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label} ({s.slotLabel})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Kích thước rãnh T
          </label>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => updateQuery("slot", "")}
              className={`h-10.5 flex-1 rounded-lg border text-xs font-bold transition-colors md:h-9.5 cursor-pointer ${
                !activeSlot
                  ? "border-[#004C97] bg-[#004C97] text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Tất cả
            </button>
            {SLOT_WIDTHS.map((slot) => {
              const active = activeSlot === String(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => updateQuery("slot", active ? "" : String(slot))}
                  className={`h-10.5 flex-1 rounded-lg border font-mono text-xs font-bold transition-colors md:h-9.5 cursor-pointer ${
                    active
                      ? "border-[#004C97] bg-[#004C97] text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {slot}mm
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Phân loại tải trọng
          </label>
          <select
            value={activeGrade}
            onChange={(e) => updateQuery("grade", e.target.value)}
            className="h-10.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base font-semibold text-slate-800 focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15 md:h-9.5 md:text-xs"
          >
            <option value="">Tất cả tải trọng</option>
            {LOAD_GRADES.map((g) => (
              <option key={g.code} value={g.code}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="md:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetAll}
              className="h-10 w-full text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Xóa toàn bộ bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
