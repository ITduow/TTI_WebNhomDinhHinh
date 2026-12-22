"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Scissors, Layers } from "lucide-react";
import type { SkuCutOptimization } from "@/lib/cut-optimizer";
import { formatNumber } from "@/lib/utils";

const SEGMENT_COLORS = [
  "bg-[#004C97]",
  "bg-[#0A6ED1]",
  "bg-[#0369A1]",
  "bg-[#0E7490]",
  "bg-[#1D4ED8]",
];

export function VisualCutPlan({
  plans,
  kerfMm,
  onKerfChange,
  compact = false,
}: {
  plans: SkuCutOptimization[];
  kerfMm: number;
  onKerfChange?: (kerf: number) => void;
  compact?: boolean;
}) {
  const [expandedSku, setExpandedSku] = useState<string | null>(
    plans[0]?.sku || null
  );

  if (plans.length === 0) return null;

  return (
    <div className="border-t border-slate-200 bg-slate-50/90 p-3.5 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-900">
            <Layers className="h-4 w-4 text-[#004C97]" />
            Tối Ưu Cắt Phôi 1D Cây Nguyên 6m (Có Mạch Cắt)
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Tự động ghép các đoạn cắt vào từng cây 6000mm để tối thiểu phế phẩm
            và tính đúng số cây cần đặt.
          </p>
        </div>

        {onKerfChange && (
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1 text-xs">
            <span className="px-2 text-[11px] font-semibold text-slate-500">
              Mạch cắt lưỡi cưa:
            </span>
            {[3, 4, 5].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onKerfChange(k)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                  kerfMm === k
                    ? "bg-[#004C97] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {k}mm
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {plans.map((plan) => {
          const isExpanded = compact ? true : expandedSku === plan.sku;
          return (
            <div
              key={plan.sku}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
            >
              {/* Summary Header Row */}
              <button
                type="button"
                onClick={() =>
                  setExpandedSku(isExpanded && !compact ? null : plan.sku)
                }
                className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50/70 cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-md bg-[#E6F0FA] px-2.5 py-1 font-mono text-xs font-extrabold text-[#004C97]">
                    {plan.sku}
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    {plan.totalBars} cây {plan.standardLengthMm / 1000}m
                  </span>
                  <span className="text-xs text-slate-500">
                    ({plan.totalPieces} đoạn • {formatNumber(plan.totalCutMeters, 2)} m /{" "}
                    {formatNumber(plan.totalStockMeters, 1)} m phôi)
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right font-mono text-xs tabular-nums">
                    <span className="font-extrabold text-[#004C97]">
                      Hiệu suất {plan.overallEfficiencyPct}%
                    </span>
                    <span className="ml-2 text-slate-400">•</span>
                    <span className="ml-2 font-bold text-[#0A6ED1]">
                      ~{formatNumber(plan.estimatedWeightKg, 2)} kg
                    </span>
                  </div>
                  {!compact &&
                    (isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    ))}
                </div>
              </button>

              {/* Visual Bar Nesting Diagram */}
              {isExpanded && (
                <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 px-3.5 py-3.5 sm:px-4">
                  {plan.bars.slice(0, 12).map((bar) => (
                    <div key={bar.barIndex} className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <span className="font-mono font-bold text-slate-700">
                          Cây #{bar.barIndex} ({bar.standardLengthMm}mm)
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-500 tabular-nums sm:text-[11px]">
                          Cắt: {bar.usedCutMm}mm • Mạch: {bar.kerfLossMm}mm •{" "}
                          <strong className="text-slate-800">
                            Dư: {bar.leftoverMm}mm
                          </strong>{" "}
                          ({bar.utilizationPct}%)
                        </span>
                      </div>

                      {/* Segmented 6000mm Visual Bar — Clean horizontal scroll on narrow mobile */}
                      <div className="overflow-x-auto pb-0.5">
                        <div className="flex h-7 w-full min-w-[380px] overflow-hidden rounded-lg border border-slate-300 bg-slate-200/80">
                          {bar.cuts.map((cutMm, idx) => {
                            const widthPct = Math.max(
                              3,
                              (cutMm / bar.standardLengthMm) * 100
                            );
                            const colorClass =
                              SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
                            return (
                              <div
                                key={`${bar.barIndex}-${idx}`}
                                style={{ width: `${widthPct}%` }}
                                title={`Đoạn ${idx + 1}: ${cutMm}mm`}
                                className={`flex items-center justify-center border-r border-white/60 px-1 font-mono text-[10px] font-bold text-white ${colorClass}`}
                              >
                                {widthPct >= 10 ? `${cutMm}` : ""}
                              </div>
                            );
                          })}
                          {bar.leftoverMm > 0 && (
                            <div
                              style={{
                                width: `${(bar.leftoverMm / bar.standardLengthMm) * 100}%`,
                              }}
                              title={`Đề-xê dư: ${bar.leftoverMm}mm`}
                              className="flex items-center justify-center bg-slate-200 px-1 font-mono text-[9px] font-semibold text-slate-600"
                            >
                              {bar.leftoverMm >= 550 ? `Dư ${bar.leftoverMm}` : ""}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {plan.bars.length > 12 && (
                    <div className="flex items-center gap-1.5 pt-1 text-[11px] font-medium text-slate-500">
                      <Scissors className="h-3.5 w-3.5" />
                      Và {plan.bars.length - 12} cây nguyên 6m tiếp theo (hiển
                      thị 12 cây đầu tiên).
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
