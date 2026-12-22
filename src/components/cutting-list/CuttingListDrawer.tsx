"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Scissors,
  Trash2,
  Copy,
  Check,
  ArrowRight,
  Package,
} from "lucide-react";
import {
  useCuttingListStore,
  summarizeCuttingList,
  buildZaloQuoteText,
} from "@/store/cutting-list-store";
import { calculateCutMetrics, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CuttingListDrawer() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  const items = useCuttingListStore((s) => s.items);
  const drawerOpen = useCuttingListStore((s) => s.drawerOpen);
  const closeDrawer = useCuttingListStore((s) => s.closeDrawer);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const updateItem = useCuttingListStore((s) => s.updateItem);
  const removeItem = useCuttingListStore((s) => s.removeItem);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || pathname.startsWith("/admin")) {
    return null;
  }

  const summary = summarizeCuttingList(items);

  const handleCopyZalo = async () => {
    const text = buildZaloQuoteText(items);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
          <div
            className="fixed inset-0"
            onClick={closeDrawer}
            aria-hidden="true"
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#002F6C] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#004C97] to-[#0EA5E9] text-white">
                  <Scissors className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold">
                    Danh Sách Cắt &amp; Báo Giá
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    {items.length} quy cách • Tự động lưu trên trình duyệt
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Đóng danh sách cắt"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50/70 p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Package className="h-7 w-7" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-slate-800">
                    Danh sách cắt đang trống
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    Chọn mã nhôm từ catalog hoặc mở trực tiếp công cụ bảng cắt
                    mini-Excel để nhập nhiều quy cách cùng lúc.
                  </p>
                  <Link
                    href="/bang-cat-bao-gia"
                    onClick={closeDrawer}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#004C97] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#003C78]"
                  >
                    Mở công cụ bảng cắt <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const isProfile = item.itemType === "PROFILE";
                  const metrics = isProfile
                    ? calculateCutMetrics(
                        item.cutLengthMm,
                        item.quantity,
                        item.weightPerMeterKg,
                        item.standardLengthM
                      )
                    : null;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-[#E6F0FA] px-2 py-0.5 font-mono text-xs font-bold text-[#004C97]">
                              {item.sku}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500">
                              {isProfile ? "Nhôm định hình" : "Phụ kiện"}
                            </span>
                          </div>
                          <div className="mt-1 text-xs font-bold text-slate-900">
                            {item.name}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          title="Xóa dòng này"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        {isProfile && (
                          <div>
                            <label className="block text-[10px] font-semibold uppercase text-slate-500">
                              Chiều dài (mm)
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              min={50}
                              max={6000}
                              step={10}
                              value={item.cutLengthMm}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  cutLengthMm: Math.max(
                                    0,
                                    Number(e.target.value) || 0
                                  ),
                                })
                              }
                              className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-base font-bold tabular-nums focus:border-[#004C97] focus:outline-none sm:h-8.5 sm:text-xs"
                            />
                          </div>
                        )}
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-slate-500">
                            Số lượng ({item.unit})
                          </label>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.id, {
                                quantity: Math.max(
                                  1,
                                  Math.floor(Number(e.target.value) || 1)
                                ),
                              })
                            }
                            className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-base font-bold tabular-nums focus:border-[#004C97] focus:outline-none sm:h-8.5 sm:text-xs"
                          />
                        </div>
                      </div>

                      {item.machiningNote && (
                        <div className="mt-2 rounded bg-slate-50 px-2 py-1 text-[11px] text-slate-600">
                          Gia công:{" "}
                          <span className="font-semibold text-slate-800">
                            {item.machiningNote}
                          </span>
                        </div>
                      )}

                      {metrics && (
                        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 font-mono text-xs tabular-nums">
                          <span className="font-bold text-[#004C97]">
                            {formatNumber(metrics.totalMeters, 2)} m
                          </span>
                          <span className="font-semibold text-slate-700">
                            ~{formatNumber(metrics.estimatedWeightKg, 2)} kg
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <div className="pb-safe border-t border-slate-200 bg-white p-4 shadow-[0_-4px_12px_rgba(15,23,42,0.04)]">
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2.5 text-center">
                  <div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Tổng mét
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-extrabold text-[#004C97] tabular-nums">
                      {formatNumber(summary.totalMeters, 2)}m
                    </div>
                  </div>
                  <div className="border-x border-slate-200">
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Cây 6m*
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-extrabold text-slate-900 tabular-nums">
                      {summary.totalEstimatedBars6m} cây
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-semibold uppercase text-slate-500">
                      Trọng lượng
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-extrabold text-[#0A6ED1] tabular-nums">
                      ~{formatNumber(summary.totalWeightKg, 1)}kg
                    </div>
                  </div>
                </div>
                <p className="mt-1.5 text-center text-[10px] text-slate-500">
                  *Chưa tính hao hụt mạch cắt 3–5mm/nhát cắt
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2">
                  <Link
                    href="/bang-cat-bao-gia"
                    onClick={closeDrawer}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#004C97] to-[#0A6ED1] px-4 text-sm font-bold text-white shadow-xs transition-all hover:from-[#003F7F] hover:to-[#0369A1]"
                  >
                    Mở Bảng Cắt &amp; Gửi Báo Giá
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopyZalo}
                    className="w-full"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-600" />
                        Đã copy! Dán gửi Zalo ngay
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy danh sách dán Zalo
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
