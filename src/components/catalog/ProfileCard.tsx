"use client";

import React from "react";
import Link from "next/link";
import { Plus, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";
import { formatNumber } from "@/lib/utils";

export interface ProfileCardData {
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
  images: string[];
  crossSectionImage: string | null;
}

export function ProfileCard({
  profile,
  compareSelected,
  onToggleCompare,
}: {
  profile: ProfileCardData;
  compareSelected?: boolean;
  onToggleCompare?: (profile: ProfileCardData) => void;
}) {
  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);

  const primaryImage =
    profile.images?.[1] ||
    profile.images?.[0] ||
    profile.crossSectionImage ||
    "/images/profiles/30x30b/section.png";

  const handleQuickAdd = () => {
    addProfileCut({
      sku: profile.sku,
      name: profile.name,
      series: profile.series,
      slotWidthMm: profile.slotWidthMm,
      weightPerMeterKg: profile.weightPerMeterKg,
      standardLengthM: profile.standardLengthM,
      cutLengthMm: 1000,
      quantity: 2,
      machiningNote: "",
      openDrawerOnAdd: false,
    });
    pushToast({
      variant: "success",
      title: `Đã thêm ${profile.sku} vào bảng cắt`,
      description: `Mặc định 1000mm × 2 đoạn (chỉnh chi tiết trong bảng cắt).`,
      actionLabel: "Mở nhanh bảng cắt",
      onAction: () => openDrawer(),
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-[0_1px_2px_rgba(0,47,108,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-[0_12px_28px_-12px_rgba(0,76,151,0.18)]">
      {/* Studio Image Stage */}
      <Link
        href={`/san-pham/${profile.slug}`}
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-[#EDF2F8] bg-white p-5"
      >
        <img
          src={primaryImage}
          alt={`Mặt cắt ${profile.name} hợp kim ${profile.alloy}${profile.slotWidthMm > 0 ? ` rãnh ${profile.slotWidthMm}mm` : ""} — TTI Việt Nam`}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.04]"
        />

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge variant="blue" className="font-mono">
            {profile.series === "khac" ? "Chuyên dụng" : `Hệ ${profile.series}`}
          </Badge>
          {profile.loadGrade !== "Standard" && (
            <Badge variant={profile.loadGrade === "H" ? "steel" : "default"}>
              Loại {profile.loadGrade}
            </Badge>
          )}
        </div>

        <span className="absolute right-3 top-3 font-mono text-[10px] font-semibold text-[#94A3B8]">
          {profile.alloy}
        </span>

        {onToggleCompare && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleCompare(profile);
            }}
            className={`absolute bottom-2.5 right-2.5 cursor-pointer rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
              compareSelected
                ? "border-[#004C97] bg-[#004C97] text-white"
                : "border-[#C8D7E8] bg-white text-[#3F4756] hover:border-[#004C97] hover:text-[#004C97]"
            }`}
          >
            {compareSelected ? "✓ So sánh" : "+ So sánh"}
          </button>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/san-pham/${profile.slug}`} className="min-w-0">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wide text-[#0A6ED1]">
              {profile.sku}
            </div>
            <h3 className="mt-0.5 truncate text-[15px] font-bold text-[#002F6C] group-hover:text-[#004C97]">
              {profile.name}
            </h3>
          </Link>
          <Link
            href={`/san-pham/${profile.slug}`}
            className="mt-0.5 text-[#94A3B8] transition-colors group-hover:text-[#0A6ED1]"
            aria-label={`Xem ${profile.name}`}
          >
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Crisp 3-Col Spec Strip */}
        <div className="mt-3.5 grid grid-cols-3 divide-x divide-[#DCE5F0] rounded-lg border border-[#DCE5F0] bg-[#F4F7FB] py-2 text-center">
          <div className="px-1">
            <div className="text-[10px] font-medium text-[#647082]">Rãnh T</div>
            <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#002F6C]">
              {profile.slotWidthMm > 0 ? `${profile.slotWidthMm}mm` : "—"}
            </div>
          </div>
          <div className="px-1">
            <div className="text-[10px] font-medium text-[#647082]">Dày</div>
            <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#002F6C]">
              {formatNumber(profile.wallThicknessMm, 2)}mm
            </div>
          </div>
          <div className="px-1">
            <div className="text-[10px] font-medium text-[#647082]">Kg/m</div>
            <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#004C97]">
              {formatNumber(profile.weightPerMeterKg, 2)}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Link
            href={`/san-pham/${profile.slug}`}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-[#C8D7E8] bg-white px-3 text-xs font-semibold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#F4F7FB]"
          >
            Thông số
          </Link>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleQuickAdd}
            className="h-9 flex-1 px-2.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            Bảng cắt
          </Button>
        </div>
      </div>
    </article>
  );
}
