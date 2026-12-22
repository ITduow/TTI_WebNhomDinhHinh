"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Scissors,
  Layers,
  AlertTriangle,
} from "lucide-react";
import type { SkuCutOptimization } from "@/lib/cut-optimizer";
import { formatNumber } from "@/lib/utils";

// Clean industrial green 2-tone alternating segments for cut pieces (clear visual separation)
const SEGMENT_COLORS = ["bg-[#15803D]", "bg-[#1E9E52]"];

// Soft red warning diagonal hatch for leftover offcut (consistent across all leftover sizes)
const LEFTOVER_SOFT_RED: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, #FEF2F2, #FEF2F2 7px, #FEE2E2 7px, #FEE2E2 14px)",
};

const LEFTOVER_HIGH_RED: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(-45deg, #FEE2E2, #FEE2E2 7px, #FECACA 7px, #FECACA 14px)",
};

function getEfficiencyStyle(pct: number): string {
  if (pct >= 85) {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (pct >= 70) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-red-200 bg-red-50 text-red-700";
}

export function VisualCutPlan({
  plans,
  kerfMm = 5,
  compact = false,
}: {
  plans: SkuCutOptimization[];
  kerfMm?: number;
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

        <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1 text-xs">
          <span className="px-2 text-[11px] font-semibold text-slate-500">
            Mạch cắt lưỡi cưa:
          </span>
          <span className="rounded-md bg-[#004C97] px-2.5 py-1 font-mono text-[11px] font-bold text-white">
            {kerfMm}mm
          </span>
        </div>
      </div>

      {/* Compact Color Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex overflow-hidden rounded-xs border border-[#15803D]/30">
            <span className="h-3 w-3 bg-[#15803D]" />
            <span className="h-3 w-3 border-l border-white bg-[#1E9E52]" />
          </span>
          Đoạn cắt sử dụng
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            style={LEFTOVER_HIGH_RED}
            className="inline-block h-3 w-5 rounded-xs border border-red-300"
          />
          Phần dư / đề-xê (cảnh báo hao hụt)
        </span>
      </div>

      <div className="mt-3.5 space-y-3">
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

                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${getEfficiencyStyle(
                      plan.overallEfficiencyPct
                    )}`}
                  >
                    {plan.overallEfficiencyPct < 70 && (
                      <AlertTriangle className="h-3 w-3 shrink-0" />
                    )}
                    Hiệu suất {plan.overallEfficiencyPct}%
                  </span>
                  <span className="font-mono text-xs font-bold text-[#002F6C] tabular-nums">
                    ~{formatNumber(plan.estimatedWeightKg, 2)} kg
                  </span>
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
                  {plan.bars.slice(0, 12).map((bar) => {
                    const isHighWaste = bar.leftoverMm >= 1000;
                    const leftoverWidthPct =
                      (bar.leftoverMm / bar.standardLengthMm) * 100;
                    return (
                      <div key={bar.barIndex} className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                          <span className="font-mono font-bold text-[#002F6C]">
                            Cây #{bar.barIndex} ({bar.standardLengthMm}mm)
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-slate-500 tabular-nums sm:text-[11px]">
                            <span>
                              Cắt: <strong className="text-slate-700">{bar.usedCutMm}mm</strong>
                            </span>
                            <span>•</span>
                            <span>Mạch: {bar.kerfLossMm}mm</span>
                            {bar.leftoverMm > 0 && (
                              <span
                                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-bold ${
                                  isHighWaste
                                    ? "border-red-300 bg-red-100/80 text-red-700"
                                    : "border-red-200 bg-red-50 text-red-600"
                                }`}
                              >
                                <AlertTriangle className="h-3 w-3 shrink-0" />
                                Dư: {bar.leftoverMm}mm
                              </span>
                            )}
                            <span className="text-slate-500">
                              ({bar.utilizationPct}%)
                            </span>
                          </div>
                        </div>

                        {/* Segmented 6000mm Visual Bar — Clean horizontal scroll on narrow mobile */}
                        <div className="overflow-x-auto pb-0.5">
                          <div className="flex h-8 w-full min-w-[380px] overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xs">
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
                                  className={`flex items-center justify-center border-r-2 border-white px-1 font-mono text-[10.5px] font-bold text-white ${colorClass}`}
                                >
                                  {widthPct >= 8 ? `${cutMm}` : ""}
                                </div>
                              );
                            })}
                            {bar.leftoverMm > 0 && (
                              <div
                                style={{
                                  width: `${leftoverWidthPct}%`,
                                  ...(isHighWaste
                                    ? LEFTOVER_HIGH_RED
                                    : LEFTOVER_SOFT_RED),
                                }}
                                title={`Phần dư (đề-xê): ${bar.leftoverMm}mm`}
                                className={`flex flex-1 items-center justify-center gap-1 border-l-2 px-1.5 font-mono text-[10px] font-extrabold ${
                                  isHighWaste
                                    ? "border-red-300 text-red-700"
                                    : "border-red-200 text-red-600"
                                }`}
                              >
                                {leftoverWidthPct >= 10 && (
                                  <>
                                    <AlertTriangle className="h-3 w-3 shrink-0" />
                                    <span className="truncate">
                                      Dư {bar.leftoverMm}mm
                                    </span>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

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
