"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LayoutGrid, Table as TableIcon, Plus, Scale, X } from "lucide-react";
import {
  ProfileCard,
  type ProfileCardData,
} from "@/components/catalog/ProfileCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";
import { formatNumber } from "@/lib/utils";

export function CatalogResultsView({
  profiles,
  emptyHref = "/nhom-dinh-hinh",
}: {
  profiles: ProfileCardData[];
  emptyHref?: string;
}) {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [compareItems, setCompareItems] = useState<ProfileCardData[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);

  const toggleCompare = (profile: ProfileCardData) => {
    setCompareItems((prev) => {
      if (prev.some((p) => p.id === profile.id)) {
        return prev.filter((p) => p.id !== profile.id);
      }
      if (prev.length >= 3) {
        pushToast({
          variant: "info",
          title: "So sánh tối đa 3 mã nhôm cùng lúc",
          description: "Hãy bỏ chọn 1 mã để thêm mã khác.",
        });
        return prev;
      }
      return [...prev, profile];
    });
  };

  if (profiles.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-2xs">
        <p className="text-sm font-bold text-slate-800">
          Không tìm thấy mã nhôm khớp với bộ lọc hiện tại.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Hãy xóa bớt điều kiện lọc hoặc liên hệ Zalo 0879 176 529 để kiểm tra
          mã đặt đùn riêng.
        </p>
        <Link
          href={emptyHref}
          className="mt-4 inline-flex rounded-lg bg-[#004C97] px-4 py-2 text-xs font-bold text-white hover:bg-[#003C78]"
        >
          Xem tất cả mã nhôm
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6">
      {/* Results Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-600">
          Hiển thị{" "}
          <strong className="font-mono text-sm font-extrabold text-slate-900">
            {profiles.length}
          </strong>{" "}
          mã nhôm định hình phù hợp{" "}
          <span className="hidden text-slate-400 sm:inline">
            • Bấm &ldquo;+ So sánh&rdquo; để đối chiếu thông số 2–3 mã
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setView("grid")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              view === "grid"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Thẻ sản phẩm
          </button>
          <button
            type="button"
            onClick={() => setView("table")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              view === "table"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            Bảng thông số kỹ thuật
          </button>
        </div>
      </div>

      {/* Floating Quick Spec Compare Bar */}
      {compareItems.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#E6F0FA] px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#004C97]">
              <Scale className="h-4 w-4" />
              Đối chiếu thông số ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#BFDBFE] bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#004C97]"
              >
                {item.sku}
                <button
                  type="button"
                  onClick={() => toggleCompare(item)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={compareItems.length < 2}
              onClick={() => setCompareModalOpen(true)}
            >
              So sánh ngay ({compareItems.length})
            </Button>
            <button
              type="button"
              onClick={() => setCompareItems([])}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Xóa
            </button>
          </div>
        </div>
      )}

      {view === "grid" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {profiles.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              compareSelected={compareItems.some((c) => c.id === profile.id)}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="sticky left-0 z-10 bg-slate-50 px-4 py-3 shadow-[2px_0_4px_-2px_rgba(0,47,108,0.08)]">Mã SKU</th>
                  <th className="px-3 py-3">Hệ / Loại</th>
                  <th className="px-3 py-3">Kích thước (mm)</th>
                  <th className="px-3 py-3">Rãnh T</th>
                  <th className="px-3 py-3 text-right">Dày vách</th>
                  <th className="px-3 py-3 text-right">Trọng lượng</th>
                  <th className="px-3 py-3">Hợp kim</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles.map((p) => (
                  <tr
                    key={p.id}
                    className="group transition-colors hover:bg-[#E6F0FA]/40"
                  >
                    <td className="sticky left-0 z-10 bg-white px-4 py-3 shadow-[2px_0_4px_-2px_rgba(0,47,108,0.06)] group-hover:bg-[#F3F8FE]">
                      <Link
                        href={`/san-pham/${p.slug}`}
                        className="group flex items-center gap-3"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                          <img
                            src={
                              p.images?.[1] ||
                              p.images?.[0] ||
                              "/images/profiles/30x30b/section.png"
                            }
                            alt={p.sku}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div>
                          <div className="font-mono font-extrabold text-[#004C97] group-hover:underline">
                            {p.sku}
                          </div>
                          <div className="text-[11px] font-medium text-slate-600">
                            {p.name}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="blue" className="font-mono">
                          Hệ {p.series}
                        </Badge>
                        {p.loadGrade !== "Standard" && (
                          <Badge
                            variant={p.loadGrade === "H" ? "steel" : "default"}
                          >
                            {p.loadGrade}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-800 tabular-nums">
                      {p.widthMm} × {p.heightMm}
                    </td>
                    <td className="px-3 py-3 font-mono font-semibold text-slate-800">
                      {p.slotWidthMm > 0 ? `${p.slotWidthMm} mm` : "—"}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-700">
                      {formatNumber(p.wallThicknessMm, 2)} mm
                    </td>
                    <td className="px-3 py-3 text-right font-mono font-extrabold text-[#004C97] tabular-nums">
                      {formatNumber(p.weightPerMeterKg, 2)} kg/m
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-600">
                      {p.alloy}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/san-pham/${p.slug}`}
                          className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Chi tiết
                        </Link>
                        <Button
                          type="button"
                          variant="cta"
                          size="sm"
                          onClick={() => {
                            addProfileCut({
                              sku: p.sku,
                              name: p.name,
                              series: p.series,
                              slotWidthMm: p.slotWidthMm,
                              weightPerMeterKg: p.weightPerMeterKg,
                              standardLengthM: p.standardLengthM,
                              cutLengthMm: 1000,
                              quantity: 2,
                              openDrawerOnAdd: false,
                            });
                            pushToast({
                              variant: "success",
                              title: `Đã thêm ${p.sku} vào bảng cắt`,
                              actionLabel: "Mở bảng cắt",
                              onAction: () => openDrawer(),
                            });
                          }}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Bảng cắt
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Side-by-Side Technical Comparison Modal */}
      {compareModalOpen && compareItems.length >= 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-2 sm:p-4">
          <div className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#002F6C] px-4 py-3.5 text-white sm:px-5 sm:py-4">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-sky-400" />
                <h3 className="text-sm font-extrabold">
                  Đối Chiếu Thông Số Kỹ Thuật ({compareItems.length} mã)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-3 sm:p-5">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="sticky left-0 z-10 w-36 bg-white py-2 pr-2 font-bold uppercase text-slate-500 sm:w-40">
                      Thông số
                    </th>
                    {compareItems.map((c) => (
                      <th key={c.id} className="px-3 py-2 text-center">
                        <div className="mx-auto mb-2 flex h-24 w-24 items-center justify-center rounded-xl border border-slate-200 bg-white p-2">
                          <img
                            src={
                              c.crossSectionImage ||
                              c.images?.[1] ||
                              c.images?.[0] ||
                              "/images/profiles/30x30b/section.png"
                            }
                            alt={c.sku}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div className="font-mono text-sm font-extrabold text-[#004C97]">
                          {c.sku}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">
                          {c.name}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    {
                      label: "Hệ nhôm",
                      render: (c: ProfileCardData) =>
                        c.series === "khac" ? "Chuyên dụng" : `Hệ ${c.series}`,
                    },
                    {
                      label: "Phân loại tải trọng",
                      render: (c: ProfileCardData) => `Loại ${c.loadGrade}`,
                    },
                    {
                      label: "Tiết diện (W × H)",
                      render: (c: ProfileCardData) =>
                        `${c.widthMm} × ${c.heightMm} mm`,
                    },
                    {
                      label: "Kích thước rãnh T",
                      render: (c: ProfileCardData) =>
                        c.slotWidthMm > 0 ? `${c.slotWidthMm} mm` : "—",
                    },
                    {
                      label: "Độ dày vách",
                      render: (c: ProfileCardData) =>
                        `${formatNumber(c.wallThicknessMm, 2)} mm`,
                    },
                    {
                      label: "Trọng lượng lý thuyết",
                      render: (c: ProfileCardData) =>
                        `~${formatNumber(c.weightPerMeterKg, 2)} kg/m`,
                      highlight: true,
                    },
                    {
                      label: "Hợp kim / Cây chuẩn",
                      render: (c: ProfileCardData) =>
                        `${c.alloy} • ${c.standardLengthM}m`,
                    },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="sticky left-0 z-10 bg-white py-2.5 pr-2 font-semibold text-slate-600">
                        {row.label}
                      </td>
                      {compareItems.map((c) => (
                        <td
                          key={c.id}
                          className={`px-3 py-2.5 text-center font-mono tabular-nums ${
                            row.highlight
                              ? "font-extrabold text-[#004C97]"
                              : "font-semibold text-slate-900"
                          }`}
                        >
                          {row.render(c)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
