"use client";

import React, { useState } from "react";
import {
  Camera,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";
import {
  FACTORY_GALLERY_PHOTOS,
  type FactoryPhotoItem,
} from "@/lib/constants";

const FILTER_TABS: Array<{
  code: "all" | FactoryPhotoItem["category"];
  label: string;
}> = [
  { code: "all", label: "Tất cả ảnh thực tế" },
  { code: "kho-xuong", label: "Kho xưởng & Kệ hàng" },
  { code: "dong-goi-po", label: "Cắt PO & Đóng gói" },
  { code: "gia-cong-khung", label: "Gia công & Lắp khung" },
];

export function FactoryGallery() {
  const [activeTab, setActiveTab] = useState<
    "all" | FactoryPhotoItem["category"]
  >("all");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visiblePhotos =
    activeTab === "all"
      ? FACTORY_GALLERY_PHOTOS
      : FACTORY_GALLERY_PHOTOS.filter((p) => p.category === activeTab);

  const currentLightboxPhoto =
    lightboxIdx !== null ? visiblePhotos[lightboxIdx] : null;

  const goPrev = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx(
      (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
    );
  };

  const goNext = () => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length);
  };

  return (
    <div>
      {/* Filter Pills — Horizontal scroll on mobile */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {FILTER_TABS.map((t) => {
            const count =
              t.code === "all"
                ? FACTORY_GALLERY_PHOTOS.length
                : FACTORY_GALLERY_PHOTOS.filter((p) => p.category === t.code)
                    .length;
            const active = activeTab === t.code;
            return (
              <button
                key={t.code}
                type="button"
                onClick={() => {
                  setActiveTab(t.code);
                  setLightboxIdx(null);
                }}
                className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? "border-[#004C97] bg-[#004C97] text-white shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#004C97]/50 hover:text-[#004C97]"
                }`}
              >
                {t.label}
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Camera className="h-3.5 w-3.5 text-[#004C97]" />
          Ảnh chụp thực tế từ hồ sơ Google Maps TTI Việt Nam
        </div>
      </div>

      {/* Photo Grid */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visiblePhotos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-md cursor-pointer"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
              <img
                src={photo.src}
                alt={photo.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900/70 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </div>
            <div className="flex-1 p-3.5">
              <h3 className="text-xs font-extrabold text-slate-900 group-hover:text-[#004C97]">
                {photo.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-600">
                {photo.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Interactive Lightbox */}
      {currentLightboxPhoto && lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 p-2 sm:p-4">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between rounded-t-xl border-b border-white/10 bg-[#002F6C] px-3.5 py-3 text-white sm:px-5">
            <div className="min-w-0 pr-3">
              <div className="truncate text-xs font-extrabold sm:text-sm">
                {currentLightboxPhoto.title}
              </div>
              <div className="text-[11px] text-sky-300">
                Ảnh {lightboxIdx + 1} / {visiblePhotos.length} • Kho xưởng TTI
                Việt Nam
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-red-600 cursor-pointer"
              aria-label="Đóng ảnh"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden bg-slate-900 p-2.5 sm:p-4">
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#004C97] sm:flex cursor-pointer"
              aria-label="Ảnh trước"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              src={currentLightboxPhoto.src}
              alt={currentLightboxPhoto.title}
              className="max-h-[65dvh] max-w-full rounded-lg object-contain sm:max-h-[70vh]"
            />

            <button
              type="button"
              onClick={goNext}
              className="absolute right-3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#004C97] sm:flex cursor-pointer"
              aria-label="Ảnh tiếp theo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="pb-safe mx-auto w-full max-w-5xl rounded-b-xl bg-[#002F6C] px-4 py-3 text-center text-xs text-slate-200 sm:px-5">
            <p>{currentLightboxPhoto.caption}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg bg-white/15 text-xs font-bold text-white active:bg-[#0A6ED1]"
              >
                <ChevronLeft className="h-4 w-4" /> Ảnh trước
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg bg-white/15 text-xs font-bold text-white active:bg-[#0A6ED1]"
              >
                Ảnh tiếp <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
