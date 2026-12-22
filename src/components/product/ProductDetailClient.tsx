"use client";

import React, { useState } from "react";
import {
  Scissors,
  Plus,
  Check,
  Image as ImageIcon,
  Compass,
  Wrench,
  ZoomIn,
  ZoomOut,
  X,
  Maximize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";
import { calculateCutMetrics, formatNumber } from "@/lib/utils";

interface ProductDetailClientProps {
  profile: {
    sku: string;
    name: string;
    series: string;
    slotWidthMm: number;
    weightPerMeterKg: number;
    standardLengthM: number;
    images: string[];
    crossSectionImage: string | null;
  };
}

const MACHINING_PRESETS = [
  "Khoan lỗ bắt bu-lông",
  "Taro ren 2 đầu",
  "Cắt vát góc 45°",
  "Phay rãnh lắp khóa",
];

export function ProductImageShowcase({
  images,
  crossSectionImage,
  name,
}: {
  images: string[];
  crossSectionImage: string | null;
  name: string;
}) {
  const gallery: { url: string; label: string; kind: "photo" | "drawing" }[] =
    [];

  if (images?.[0]) {
    gallery.push({ url: images[0], label: "Ảnh thực tế", kind: "photo" });
  }
  if (crossSectionImage) {
    gallery.push({
      url: crossSectionImage,
      label: "Bản vẽ CAD",
      kind: "drawing",
    });
  }
  if (images?.[1]) {
    gallery.push({
      url: images[1],
      label: "Mặt cắt 2D",
      kind: "drawing",
    });
  }
  if (gallery.length === 0) {
    gallery.push({
      url: "/images/profiles/30x30b/photo.png",
      label: "Ảnh sản phẩm",
      kind: "photo",
    });
  }

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState<1 | 1.5 | 2>(1);
  const current = gallery[activeIdx] || gallery[0];

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            {current.kind === "drawing" ? (
              <Compass className="h-4 w-4 text-[#004C97]" />
            ) : (
              <ImageIcon className="h-4 w-4 text-[#004C97]" />
            )}
            {current.label}
          </span>
          <div className="flex items-center gap-2">
            <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-500">
              Đơn vị: mm
            </span>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setLightboxOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA] cursor-pointer"
              title="Phóng to bản vẽ kỹ thuật"
            >
              <Maximize2 className="h-3 w-3" />
              Phóng to
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            setLightboxOpen(true);
          }}
          className="group relative flex aspect-[4/3] w-full cursor-zoom-in items-center justify-center bg-white p-3 sm:p-6"
        >
          <img
            src={current.url}
            alt={`${name} — ${current.label} hợp kim 6063-T5 TTI Việt Nam`}
            className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-lg bg-[#002F6C]/80 px-2.5 py-1 text-[10.5px] font-semibold text-white opacity-90 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            Chạm để phóng to bản vẽ
          </span>
        </button>
      </div>

      {gallery.length > 1 && (
        <div className="grid grid-cols-3 gap-2.5">
          {gallery.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`flex flex-col items-center rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                idx === activeIdx
                  ? "border-[#004C97] bg-[#E6F0FA]/60 ring-2 ring-[#004C97]/20 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex h-16 w-full items-center justify-center">
                <img
                  src={item.url}
                  alt={`${name} — ${item.label} hợp kim 6063-T5`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <span className="mt-1.5 line-clamp-1 text-[11px] font-bold text-slate-700">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Technical Drawing Zoom Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/90 p-2 sm:p-4">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 rounded-t-xl border-b border-white/10 bg-[#002F6C] px-3.5 py-2.5 text-white sm:px-5 sm:py-3">
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-extrabold sm:text-sm">
                {name} — {current.label}
              </div>
              <div className="font-mono text-[10px] text-sky-300 sm:text-[11px]">
                Phóng đại: {Math.round(zoom * 100)}% • Cuộn để soi kích thước
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {([1, 1.5, 2] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setZoom(z)}
                  className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 font-mono text-[11px] font-bold sm:px-2.5 sm:text-xs cursor-pointer ${
                    zoom === z
                      ? "bg-[#0A6ED1] text-white"
                      : "bg-white/10 text-slate-200 hover:bg-white/20"
                  }`}
                >
                  {z === 1 ? (
                    <ZoomOut className="h-3.5 w-3.5" />
                  ) : (
                    <ZoomIn className="h-3.5 w-3.5" />
                  )}
                  {Math.round(z * 100)}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-red-600 cursor-pointer"
                aria-label="Đóng xem phóng to"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-auto rounded-b-xl bg-white p-3 sm:p-6">
            <img
              src={current.url}
              alt={`${name} - ${current.label}`}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
              }}
              className="max-h-[75vh] max-w-full object-contain transition-transform duration-200"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function QuickCutCalculatorForm({ profile }: ProductDetailClientProps) {
  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);

  const [cutLengthMm, setCutLengthMm] = useState(1200);
  const [quantity, setQuantity] = useState(4);
  const [selectedMachining, setSelectedMachining] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState("");
  const [justAdded, setJustAdded] = useState(false);

  const metrics = calculateCutMetrics(
    cutLengthMm,
    quantity,
    profile.weightPerMeterKg,
    profile.standardLengthM
  );

  const togglePreset = (preset: string) => {
    setSelectedMachining((prev) =>
      prev.includes(preset)
        ? prev.filter((p) => p !== preset)
        : [...prev, preset]
    );
  };

  const handleAddCut = (e: React.FormEvent) => {
    e.preventDefault();
    const noteParts = [...selectedMachining];
    if (customNote.trim()) noteParts.push(customNote.trim());

    addProfileCut({
      sku: profile.sku,
      name: profile.name,
      series: profile.series,
      slotWidthMm: profile.slotWidthMm,
      weightPerMeterKg: profile.weightPerMeterKg,
      standardLengthM: profile.standardLengthM,
      cutLengthMm: Math.max(50, cutLengthMm),
      quantity: Math.max(1, quantity),
      machiningNote: noteParts.join("; "),
      openDrawerOnAdd: false,
    });

    pushToast({
      variant: "success",
      title: `Đã thêm ${profile.sku} (${cutLengthMm}mm × ${quantity})`,
      description: `Tổng ${formatNumber(metrics.totalMeters, 2)} m (~${formatNumber(metrics.estimatedWeightKg, 2)} kg)`,
      actionLabel: "Mở bảng cắt",
      onAction: () => openDrawer(),
    });

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <form
      onSubmit={handleAddCut}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between gap-2 bg-[#002F6C] px-4 py-3 text-white sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          <Scissors className="h-4 w-4 shrink-0 text-sky-400" />
          <h2 className="truncate text-sm font-bold">
            Nhập Quy Cách Cắt Nhanh ({profile.sku})
          </h2>
        </div>
        <span className="shrink-0 whitespace-nowrap font-mono text-[11px] text-slate-300">
          Max {profile.standardLengthM * 1000}mm
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Chiều dài cắt (mm)
            </label>
            <div className="relative">
              <input
                type="number"
                inputMode="numeric"
                min={50}
                max={6000}
                step={1}
                required
                value={cutLengthMm}
                onChange={(e) => setCutLengthMm(Number(e.target.value) || 0)}
                className="h-11 w-full rounded-lg border border-slate-300 pl-3 pr-10 font-mono text-base font-extrabold text-slate-900 tabular-nums focus:border-[#004C97] focus:outline-none focus:ring-3 focus:ring-[#004C97]/15 sm:h-10 sm:text-sm"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-semibold text-slate-400">
                mm
              </span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">
              Số lượng (đoạn)
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={10000}
              required
              value={quantity}
              onChange={(e) =>
                setQuantity(
                  Math.max(1, Math.floor(Number(e.target.value) || 1))
                )
              }
              className="h-11 w-full rounded-lg border border-slate-300 px-3 font-mono text-base font-extrabold text-slate-900 tabular-nums focus:border-[#004C97] focus:outline-none focus:ring-3 focus:ring-[#004C97]/15 sm:h-10 sm:text-sm"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Wrench className="h-3.5 w-3.5 text-slate-400" />
            Tùy chọn gia công thêm
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MACHINING_PRESETS.map((preset) => {
              const active = selectedMachining.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => togglePreset(preset)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "border-[#004C97] bg-[#E6F0FA] text-[#004C97]"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {active ? "✓ " : "+ "}
                  {preset}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Ghi chú thêm (VD: taro M8 sâu 20mm, khoan Ø6.5)..."
            className="mt-2.5 h-10.5 w-full rounded-lg border border-slate-300 px-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#004C97] focus:outline-none sm:h-9.5 sm:text-xs"
          />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
          <div>
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Tổng mét dài
            </div>
            <div className="mt-0.5 font-mono text-base font-extrabold text-[#004C97] tabular-nums">
              {formatNumber(metrics.totalMeters, 2)} m
            </div>
          </div>
          <div className="border-x border-slate-200">
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Cây nguyên 6m
            </div>
            <div className="mt-0.5 font-mono text-base font-extrabold text-slate-900 tabular-nums">
              {metrics.estimatedBars} cây*
            </div>
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase text-slate-500">
              Trọng lượng
            </div>
            <div className="mt-0.5 font-mono text-base font-extrabold text-[#0A6ED1] tabular-nums">
              ~{formatNumber(metrics.estimatedWeightKg, 2)} kg
            </div>
          </div>
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500">
          *Xem sơ đồ tối ưu cắt cây 6m (tính mạch cắt 5mm) trong trang Bảng
          cắt.
        </p>

        <Button
          type="submit"
          variant="cta"
          size="lg"
          className="mt-4 w-full text-sm"
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" />
              Đã thêm vào Danh sách cắt!
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Thêm vào danh sách cắt báo giá
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
