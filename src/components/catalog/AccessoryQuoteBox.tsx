"use client";

import React, { useState } from "react";
import { Plus, Check, Phone, Scissors } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { COMPANY_INFO } from "@/lib/constants";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";

interface AccessoryQuoteBoxProps {
  sku: string;
  name: string;
  unit: string;
}

export function AccessoryQuoteBox({ sku, name, unit }: AccessoryQuoteBoxProps) {
  const addAccessoryItem = useCuttingListStore((s) => s.addAccessoryItem);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);
  const [qty, setQty] = useState(50);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    const safeQty = Math.max(1, qty);
    addAccessoryItem({
      sku,
      name,
      unit,
      quantity: safeQty,
      openDrawerOnAdd: false,
    });
    pushToast({
      variant: "success",
      title: `Đã thêm ${sku}`,
      description: `${name} × ${safeQty} ${unit}`,
      actionLabel: "Mở bảng báo giá",
      onAction: () => openDrawer(),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="rounded-xl border border-[#C6DCF4] bg-[#F4F8FC] p-5">
      <div className="text-xs font-extrabold uppercase tracking-wider text-[#004C97]">
        Thêm phụ kiện vào danh sách báo giá
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Nhập số lượng dự kiến ({unit.toLowerCase()}) để gộp chung cùng bảng cắt nhôm định hình.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[20, 50, 100, 200].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setQty(preset)}
            className={`rounded-md border px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
              qty === preset
                ? "border-[#004C97] bg-[#004C97] text-white"
                : "border-[#C8D7E8] bg-white text-[#002F6C] hover:border-[#004C97]"
            }`}
          >
            {preset} {unit}
          </button>
        ))}
      </div>

      <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
        <div className="flex items-center overflow-hidden rounded-lg border border-[#C8D7E8] bg-white">
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            className="h-11 w-24 px-3 text-center font-mono text-base font-bold tabular-nums text-[#002F6C] focus:outline-none"
            aria-label="Số lượng phụ kiện"
          />
          <span className="border-l border-[#DCE5F0] bg-[#F4F7FB] px-3 py-3 text-xs font-bold text-[#647082]">
            {unit}
          </span>
        </div>

        <Button
          type="button"
          variant={added ? "accent" : "cta"}
          size="lg"
          onClick={handleAdd}
          className="h-11 flex-1"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Đã thêm vào bảng báo giá
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" /> Thêm vào danh sách báo giá
            </>
          )}
        </Button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE7F5] pt-3 text-xs">
        <Link
          href="/bang-cat-bao-gia"
          className="inline-flex items-center gap-1.5 font-bold text-[#004C97] hover:underline"
        >
          <Scissors className="h-3.5 w-3.5" />
          Mở công cụ bảng cắt 1D
        </Link>
        <a
          href={COMPANY_INFO.hotlines[0].zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-bold text-[#002F6C] hover:text-[#004C97]"
        >
          <Phone className="h-3.5 w-3.5" />
          Zalo báo giá: {COMPANY_INFO.hotlines[0].phone}
        </a>
      </div>
    </div>
  );
}
