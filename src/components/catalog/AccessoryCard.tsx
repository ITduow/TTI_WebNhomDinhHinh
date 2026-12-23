"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Check, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ACCESSORY_CATEGORY_MAP } from "@/lib/constants";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";

export interface AccessoryCardData {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  compatibleSeries: string[];
  compatibleSlotWidthMm: number | null;
  material: string;
  unit: string;
  image: string | null;
  description: string | null;
}

export function AccessoryCard({
  accessory,
  compact = false,
}: {
  accessory: AccessoryCardData;
  compact?: boolean;
}) {
  const addAccessoryItem = useCuttingListStore((s) => s.addAccessoryItem);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);
  const [qty, setQty] = useState(20);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    const safeQty = Math.max(1, qty);
    addAccessoryItem({
      sku: accessory.sku,
      name: accessory.name,
      unit: accessory.unit,
      quantity: safeQty,
      openDrawerOnAdd: false,
    });
    pushToast({
      variant: "success",
      title: `Đã thêm ${accessory.sku}`,
      description: `${accessory.name} × ${safeQty} ${accessory.unit}`,
      actionLabel: "Xem danh sách cắt",
      onAction: () => openDrawer(),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-[0_1px_2px_rgba(0,47,108,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-[0_12px_28px_-12px_rgba(0,76,151,0.18)]">
      <Link
        href={`/phu-kien/${accessory.slug}`}
        className={`relative flex items-center justify-center overflow-hidden border-b border-[#EDF2F8] bg-[#F8FAFD] p-3 ${
          compact ? "aspect-[16/10]" : "aspect-[4/3]"
        }`}
      >
        <img
          src={accessory.image || "/images/accessories/ke-goc.svg"}
          alt={accessory.name}
          loading="lazy"
          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
        />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1">
          <Badge variant="blue" className="font-mono">
            {accessory.sku}
          </Badge>
          {accessory.compatibleSlotWidthMm && (
            <Badge variant="outline" className="font-mono">
              Rãnh {accessory.compatibleSlotWidthMm}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#647082]">
            {ACCESSORY_CATEGORY_MAP.get(accessory.category) || accessory.category}
          </div>
          <Link
            href={`/phu-kien/${accessory.slug}`}
            className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#004C97] hover:underline"
          >
            Chi tiết
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <h3 className="mt-1 text-sm font-bold leading-snug text-[#002F6C]">
          <Link
            href={`/phu-kien/${accessory.slug}`}
            className="hover:text-[#004C97] hover:underline"
          >
            {accessory.name}
          </Link>
        </h3>
        {!compact && accessory.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#647082]">
            {accessory.description}
          </p>
        )}

        <div className="mt-3 space-y-1.5 border-t border-[#EDF2F8] pt-2.5 text-xs text-[#647082]">
          <div className="truncate">
            <span className="text-[#94A3B8]">Vật liệu:</span>{" "}
            <span className="font-medium text-[#3F4756]">
              {accessory.material}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[#94A3B8]">Hệ:</span>
            {accessory.compatibleSeries.map((s) => (
              <span
                key={s}
                className="rounded-md border border-[#DCE5F0] bg-[#F4F7FB] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#002F6C]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-3.5">
          <div className="flex items-center overflow-hidden rounded-lg border border-[#C8D7E8] bg-white">
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 w-14 px-2 text-center font-mono text-base font-bold tabular-nums text-[#002F6C] focus:outline-none sm:h-8.5 sm:w-13 sm:text-xs"
              aria-label="Số lượng phụ kiện"
            />
            <span className="border-l border-[#DCE5F0] bg-[#F4F7FB] px-2 py-2.5 text-[10px] font-semibold text-[#647082] sm:py-2">
              {accessory.unit}
            </span>
          </div>
          <Button
            type="button"
            variant={added ? "accent" : "primary"}
            size="sm"
            onClick={handleAdd}
            className="h-10 flex-1 text-xs sm:h-8.5"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Đã thêm
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Thêm
              </>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
