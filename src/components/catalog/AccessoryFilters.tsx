"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, Filter, RotateCcw, Search } from "lucide-react";
import { ACCESSORY_CATEGORIES, SERIES_LIST } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function AccessoryFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeCategory = searchParams.get("category") || "";
  const activeSeries = searchParams.get("series") || "";
  const activeQ = searchParams.get("q") || "";

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const qs = params.toString();
    router.push(qs ? `/phu-kien?${qs}` : "/phu-kien");
  };

  const activeFilterCount = [activeCategory, activeSeries, activeQ].filter(
    Boolean
  ).length;
  const hasFilters = activeFilterCount > 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs sm:p-4">
      <div className="flex items-center justify-between gap-2 md:border-b md:border-slate-100 md:pb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex flex-1 items-center justify-between gap-2 text-left text-xs font-extrabold uppercase tracking-wider text-slate-800 md:pointer-events-none"
        >
          <span className="inline-flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-[#004C97]" />
            Lọc phụ kiện theo loại &amp; hệ nhôm
            {hasFilters && (
              <span className="rounded-full bg-[#004C97] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white md:hidden">
                {activeFilterCount}
              </span>
            )}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform md:hidden ${
              mobileOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/phu-kien")}
            className="h-7 shrink-0 px-2 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Xóa bộ lọc
          </Button>
        )}
      </div>

      <div
        className={`${
          mobileOpen ? "mt-3.5 grid" : "hidden"
        } gap-3.5 md:mt-3.5 md:grid md:grid-cols-3 md:gap-4`}
      >
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Tìm tên / mã phụ kiện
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
              placeholder="VD: con trượt, ke góc, KG-3030..."
              className="h-10.5 w-full rounded-lg border border-slate-300 bg-white pl-8 pr-2.5 text-base focus:border-[#004C97] focus:outline-none md:h-9 md:text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Nhóm phụ kiện
          </label>
          <select
            value={activeCategory}
            onChange={(e) => updateQuery("category", e.target.value)}
            className="h-10.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base font-medium text-slate-800 focus:border-[#004C97] focus:outline-none md:h-9 md:text-xs"
          >
            <option value="">Tất cả loại phụ kiện</option>
            {ACCESSORY_CATEGORIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Hệ nhôm tương thích
          </label>
          <select
            value={activeSeries}
            onChange={(e) => updateQuery("series", e.target.value)}
            className="h-10.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-base font-medium text-slate-800 focus:border-[#004C97] focus:outline-none md:h-9 md:text-xs"
          >
            <option value="">Tất cả hệ nhôm</option>
            {SERIES_LIST.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label} ({s.slotLabel})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
