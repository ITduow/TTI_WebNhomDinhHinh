"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Scissors,
  PackageCheck,
  Truck,
  Layers,
  Clock,
  Plus,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Navigation,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { useCuttingListStore } from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";

interface WarehouseSlide {
  id: string;
  src: string;
  tag: string;
  title: string;
  caption: string;
}

const WAREHOUSE_SLIDES: WarehouseSlide[] = [
  {
    id: "wide",
    src: "/images/factory/tti-warehouse-wide.jpg",
    tag: "Kho xưởng chính",
    title: "Toàn cảnh kho nhôm cây 6m & khu máy cắt Biên Hòa",
    caption:
      "Nền epoxy công nghiệp sạch sẽ, bố trí khu kệ nhôm nguyên cây 6m tách biệt khu máy cắt kỹ thuật số và khu tập kết giao hàng.",
  },
  {
    id: "cutting",
    src: "/images/factory/tti-bandsaw-cutting.jpg",
    tag: "Máy cắt CNC",
    title: "Khu máy cắt nhôm kỹ thuật số & cưa bàn trượt CNAS",
    caption:
      "Trang bị máy cắt nhôm bán tự động có băng tải con lăn đo kích thước chuẩn xác ±0.5mm, hệ thống hút phoi và máy cưa bàn trượt CNAS DW90.",
  },
  {
    id: "bundles",
    src: "/images/factory/tti-pallet-bundles.jpg",
    tag: "Đóng gói PO",
    title: "Bó nhôm 60x60 & 40x40B cắt lẻ ±0.5mm, bọc màng PE",
    caption:
      "Mỗi quy cách cắt đều được quấn màng PE chống trầy lớp anode mờ bạc và ghi rõ mã PO, chiều dài cắt từng bó trước khi xuất kho.",
  },
  {
    id: "frame",
    src: "/images/factory/tti-assembled-frame.jpg",
    tag: "Lắp ráp thực tế",
    title: "Gia công & lắp ráp khung máy công nghiệp tại xưởng",
    caption:
      "Nhận cắt theo bản vẽ 2D/3D, khoan lỗ bắt bu-lông, taro ren đầu thanh và dựng sẵn kết cấu khung bàn thao tác, buồng bảo vệ máy.",
  },
  {
    id: "racks",
    src: "/images/factory/tti-racks-stock.jpg",
    tag: "Sẵn kho 6m",
    title: "Hệ giá kệ lưu kho cây nguyên 6m từ Hệ 15 đến Hệ 80",
    caption:
      "Sẵn kho số lượng lớn 87 quy cách nhôm 6063-T5 và phụ kiện rãnh 6/8/10mm, đáp ứng tiến độ gấp cho nhà máy tại các KCN.",
  },
];

interface QuickSpecRow {
  sku: string;
  name: string;
  slug: string;
  series: string;
  group: "all" | "30" | "40" | "heavy";
  slotWidthMm: number;
  wallThicknessMm: number;
  weightPerMeterKg: number;
  app: string;
}

const QUICK_SPECS: QuickSpecRow[] = [
  {
    sku: "20x20",
    name: "Nhôm Định Hình 20x20",
    slug: "nhom-dinh-hinh-20x20",
    series: "20",
    group: "all",
    slotWidthMm: 6,
    wallThicknessMm: 1.3,
    weightPerMeterKg: 0.451,
    app: "Jig, khung nhẹ",
  },
  {
    sku: "30x30B",
    name: "Nhôm Định Hình 30x30B",
    slug: "nhom-dinh-hinh-30x30b",
    series: "30",
    group: "30",
    slotWidthMm: 8,
    wallThicknessMm: 1.8,
    weightPerMeterKg: 0.804,
    app: "Bàn thao tác chuẩn",
  },
  {
    sku: "30x60B",
    name: "Nhôm Định Hình 30x60B",
    slug: "nhom-dinh-hinh-30x60b",
    series: "30",
    group: "30",
    slotWidthMm: 8,
    wallThicknessMm: 1.8,
    weightPerMeterKg: 1.405,
    app: "Dầm băng tải nhẹ",
  },
  {
    sku: "40x40B",
    name: "Nhôm Định Hình 40x40B",
    slug: "nhom-dinh-hinh-40x40b",
    series: "40",
    group: "40",
    slotWidthMm: 8,
    wallThicknessMm: 2.2,
    weightPerMeterKg: 1.616,
    app: "Khung máy tự động",
  },
  {
    sku: "40x80H",
    name: "Nhôm Định Hình 40x80H",
    slug: "nhom-dinh-hinh-40x80h",
    series: "40",
    group: "40",
    slotWidthMm: 8,
    wallThicknessMm: 2.3,
    weightPerMeterKg: 2.62,
    app: "Khung tải nặng",
  },
  {
    sku: "45x45",
    name: "Nhôm Định Hình 45x45",
    slug: "nhom-dinh-hinh-45x45",
    series: "45",
    group: "heavy",
    slotWidthMm: 10,
    wallThicknessMm: 2.2,
    weightPerMeterKg: 1.719,
    app: "Chuẩn nhà máy FDI",
  },
  {
    sku: "60x60HB-3mm",
    name: "Nhôm Định Hình 60x60HB Dày 3mm",
    slug: "nhom-dinh-hinh-60x60hb-3mm",
    series: "60",
    group: "heavy",
    slotWidthMm: 8,
    wallThicknessMm: 3.0,
    weightPerMeterKg: 3.141,
    app: "Chân băng tải nặng",
  },
  {
    sku: "80x80H4.0",
    name: "Nhôm Định Hình 80x80H4.0",
    slug: "nhom-dinh-hinh-80x80h4-0",
    series: "80",
    group: "heavy",
    slotWidthMm: 8,
    wallThicknessMm: 4.0,
    weightPerMeterKg: 4.893,
    app: "Bệ máy CNC, Robot",
  },
];

const SPEC_TABS = [
  { key: "all", label: "Phổ biến" },
  { key: "30", label: "Hệ 30" },
  { key: "40", label: "Hệ 40" },
  { key: "heavy", label: "Tải nặng" },
] as const;

const CAPABILITIES = [
  {
    icon: Scissors,
    title: "Cắt máy ±0.5 mm",
    desc: "Cắt vuông 90°/45°, khoan lỗ & taro ren đầu thanh theo bản vẽ.",
  },
  {
    icon: Layers,
    title: "Sẵn kho 87 mã 6m",
    desc: "Hợp kim 6063-T5 anode mờ bạc, đủ phụ kiện rãnh 6 / 8 / 10mm.",
  },
  {
    icon: PackageCheck,
    title: "Đóng bó ghi mã PO",
    desc: "Quấn màng PE chống xước từng bó, dán tem kích thước dễ kiểm đếm.",
  },
  {
    icon: Truck,
    title: "Giao nhanh các KCN",
    desc: "Amata, Biên Hòa 1–2, Long Thành, VSIP, Sóng Thần & chành toàn quốc.",
  },
];

export function WarehouseShowcaseSection() {
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [specTab, setSpecTab] = useState<"all" | "30" | "40" | "heavy">("all");

  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);
  const pushToast = useToastStore((s) => s.push);

  const currentSlide = WAREHOUSE_SLIDES[activeSlideIdx];
  const visibleSpecs =
    specTab === "all"
      ? QUICK_SPECS
      : QUICK_SPECS.filter((r) => r.group === specTab);

  const handleQuickAddRow = (row: QuickSpecRow) => {
    addProfileCut({
      sku: row.sku,
      name: row.name,
      series: row.series,
      slotWidthMm: row.slotWidthMm,
      weightPerMeterKg: row.weightPerMeterKg,
      standardLengthM: 6,
      cutLengthMm: 1000,
      quantity: 4,
      machiningNote: "",
      openDrawerOnAdd: false,
    });
    pushToast({
      variant: "success",
      title: `Đã thêm ${row.sku} vào bảng cắt`,
      description: `Mặc định 1.000mm × 4 đoạn (${row.weightPerMeterKg} kg/m).`,
      actionLabel: "Mở bảng cắt",
      onAction: () => openDrawer(),
    });
  };

  const prevSlide = () =>
    setActiveSlideIdx(
      (i) => (i - 1 + WAREHOUSE_SLIDES.length) % WAREHOUSE_SLIDES.length
    );
  const nextSlide = () =>
    setActiveSlideIdx((i) => (i + 1) % WAREHOUSE_SLIDES.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft")
        setActiveSlideIdx(
          (i) => (i - 1 + WAREHOUSE_SLIDES.length) % WAREHOUSE_SLIDES.length
        );
      else if (e.key === "ArrowRight")
        setActiveSlideIdx((i) => (i + 1) % WAREHOUSE_SLIDES.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
      {/* Unified Full-Width Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
            03 / Năng lực kho xưởng thực tế
          </div>
          <h2 className="mt-1.5 text-balance text-2xl font-bold text-[#002F6C] sm:text-[28px]">
            Kho hàng &amp; xưởng cắt trực tiếp tại Biên Hòa
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#3F4756]">
            Kỹ sư và bộ phận thu mua có thể kiểm tra trực tiếp chất lượng nhôm
            6063-T5, độ dày vách và tiến độ cắt lẻ theo PO ngay tại kho xưởng
            TTI Việt Nam ở Trảng Dài, Biên Hòa.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
          <Link
            href="/gioi-thieu"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#004C97] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#002F6C] sm:flex-none sm:px-4"
          >
            Xem hồ sơ kho xưởng (14 ảnh)
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
          <a
            href={COMPANY_INFO.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C8D7E8] bg-white px-3.5 text-xs font-semibold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#F4F7FB] sm:px-4"
          >
            <MapPin className="h-3.5 w-3.5 text-[#0A6ED1]" />
            Google Maps
          </a>
        </div>
      </div>

      {/* Balanced 12-Col Bento Layout (min-w-0 on both columns prevents any mobile track blowout) */}
      <div className="mt-6 grid gap-5 sm:mt-7 sm:gap-6 lg:grid-cols-12 lg:items-stretch">
        {/* LEFT COLUMN (7 cols): Interactive Warehouse Visual Stage + Capabilities */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          {/* Interactive Main Warehouse Photo Stage (flex-1 balances Desktop height with right column) */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-[0_12px_30px_-14px_rgba(0,47,108,0.14)]">
            <div className="group/stage relative aspect-[4/3] w-full flex-1 overflow-hidden bg-[#002F6C] sm:aspect-[16/10] lg:min-h-[380px]">
              <img
                src={currentSlide.src}
                alt={currentSlide.title}
                className="h-full w-full object-cover transition-all duration-300"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002F6C]/90 via-[#002F6C]/20 to-transparent" />

              {/* Top Overlay Badges */}
              <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2 sm:left-3.5 sm:right-3.5 sm:top-3.5">
                <span className="inline-flex min-w-0 items-center gap-1.5 rounded-lg bg-[#002F6C]/85 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-xs sm:px-3 sm:text-[11px]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#7CC0FF]" />
                  <span className="truncate">
                    {currentSlide.tag} • {activeSlideIdx + 1}/
                    {WAREHOUSE_SLIDES.length}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white/95 px-2.5 text-[11px] font-bold text-[#002F6C] shadow-xs transition-colors hover:bg-white cursor-pointer"
                  aria-label="Phóng to ảnh kho xưởng"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#004C97]" />
                  <span className="hidden sm:inline">Phóng to</span>
                </button>
              </div>

              {/* Direct Prev/Next Slide Arrows on Photo Stage */}
              <button
                type="button"
                onClick={prevSlide}
                className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#002F6C]/70 text-white shadow-sm backdrop-blur-xs transition-all hover:bg-[#004C97] sm:opacity-85 sm:group-hover/stage:opacity-100 cursor-pointer"
                aria-label="Ảnh kho xưởng trước"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#002F6C]/70 text-white shadow-sm backdrop-blur-xs transition-all hover:bg-[#004C97] sm:opacity-85 sm:group-hover/stage:opacity-100 cursor-pointer"
                aria-label="Ảnh kho xưởng tiếp theo"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>

              {/* Bottom Caption Overlay (concise on mobile so photo remains clearly visible) */}
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-5">
                <h3 className="text-[13.5px] font-bold leading-snug sm:text-base">
                  {currentSlide.title}
                </h3>
                <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-blue-100/95 sm:block">
                  {currentSlide.caption}
                </p>
              </div>
            </div>

            {/* Mobile-only clean caption strip below photo (keeps photo unobstructed on 375px screens) */}
            <div className="border-t border-[#E6EEF7] bg-white px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#3F4756] sm:hidden">
              {currentSlide.caption}
            </div>

            {/* Interactive 5-Photo Thumbnail Filmstrip (Smooth horizontal snap scroller on mobile, 5-col grid on sm+) */}
            <div className="relative border-t border-[#DCE5F0] bg-[#F4F7FB] p-2.5 sm:p-3">
              <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto snap-x snap-mandatory pr-6 sm:grid sm:grid-cols-5 sm:overflow-visible sm:pr-0">
                {WAREHOUSE_SLIDES.map((slide, idx) => {
                  const active = idx === activeSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlideIdx(idx)}
                      className={`group relative w-[106px] shrink-0 snap-start overflow-hidden rounded-lg border text-left transition-all cursor-pointer sm:w-auto ${
                        active
                          ? "border-[#0A6ED1] ring-2 ring-[#0A6ED1]/30"
                          : "border-[#DCE5F0] opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#002F6C]">
                        <img
                          src={slide.src}
                          alt={slide.tag}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div
                        className={`truncate px-1.5 py-1 text-center text-[10px] font-semibold ${
                          active
                            ? "bg-[#004C97] text-white"
                            : "bg-white text-[#3F4756]"
                        }`}
                      >
                        {slide.tag}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F4F7FB] via-[#F4F7FB]/80 to-transparent sm:hidden" />
            </div>
          </div>

          {/* 4 Factory Capability Proof Tiles (2×2 Balanced Grid) */}
          <div className="grid gap-3 sm:grid-cols-2">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="flex items-start gap-3 rounded-xl border border-[#DCE5F0] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,47,108,0.04)] transition-colors hover:border-[#004C97]/60"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F0FA] text-[#004C97]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#002F6C]">
                      {cap.title}
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#647082]">
                      {cap.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Interactive Quick Spec Table + Direct Warehouse Location Card */}
        <div className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-5">
          {/* Interactive Quick Spec Card with 1-Click Add to Cut List */}
          <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-[0_12px_30px_-14px_rgba(0,47,108,0.12)]">
            <div className="bg-gradient-to-r from-[#002F6C] to-[#004C97] px-3.5 py-3.5 text-white sm:px-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-blue-200">
                    Bảng tra nhanh thông số
                  </div>
                  <div className="mt-0.5 text-sm font-bold leading-snug">
                    Mã 6063-T5 đặt cắt nhiều nhất
                  </div>
                </div>
                <span className="shrink-0 whitespace-nowrap rounded-md bg-white/15 px-2 py-1 font-mono text-[10.5px] font-bold text-white sm:px-2.5 sm:text-[11px]">
                  L = 6.000mm
                </span>
              </div>

              {/* Filter Tabs */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {SPEC_TABS.map((t) => {
                  const active = specTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSpecTab(t.key)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-white text-[#002F6C] shadow-xs"
                          : "bg-white/12 text-blue-100 hover:bg-white/20"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zero-overflow responsive table: 3 crisp columns on mobile (<640px), full 5 columns on sm+ */}
            <div className="w-full flex-1 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#DCE5F0] bg-[#F4F7FB] font-mono text-[10px] uppercase text-[#647082]">
                  <tr>
                    <th className="px-3.5 py-2.5 sm:px-4">Mã SKU</th>
                    <th className="hidden px-2.5 py-2.5 sm:table-cell">Rãnh</th>
                    <th className="hidden px-2.5 py-2.5 text-right sm:table-cell">
                      Dày
                    </th>
                    <th className="px-2 py-2.5 text-right sm:px-2.5">Kg/m</th>
                    <th className="px-3.5 py-2.5 text-right">Cắt nhanh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F8]">
                  {visibleSpecs.map((row) => (
                    <tr
                      key={row.sku}
                      className="group transition-colors hover:bg-[#F4F7FB]"
                    >
                      <td className="px-3.5 py-2.5 sm:px-4">
                        <Link
                          href={`/san-pham/${row.slug}`}
                          className="font-mono font-bold text-[#004C97] hover:text-[#0A6ED1] hover:underline"
                        >
                          {row.sku}
                        </Link>
                        <div className="text-[10.5px] text-[#647082]">
                          {row.app}
                        </div>
                        <div className="mt-0.5 font-mono text-[10px] text-[#475569] sm:hidden">
                          Rãnh {row.slotWidthMm}mm • Dày{" "}
                          {row.wallThicknessMm.toFixed(1)}mm
                        </div>
                      </td>
                      <td className="hidden px-2.5 py-2.5 font-mono text-[#3F4756] sm:table-cell">
                        {row.slotWidthMm}mm
                      </td>
                      <td className="hidden px-2.5 py-2.5 text-right font-mono tabular-nums text-[#3F4756] sm:table-cell">
                        {row.wallThicknessMm.toFixed(1)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-2.5 text-right font-mono font-bold tabular-nums text-[#002F6C] sm:px-2.5">
                        {row.weightPerMeterKg.toFixed(2)}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleQuickAddRow(row)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[#C6DCF4] bg-[#E6F0FA] px-2.5 text-[11px] font-bold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#004C97] hover:text-white cursor-pointer sm:h-7 sm:px-2"
                          title={`Thêm ${row.sku} vào bảng cắt`}
                        >
                          <Plus className="h-3 w-3" />
                          Cắt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE5F0] bg-[#E6F0FA]/60 px-3.5 py-3 text-xs sm:px-4">
              <span className="text-[#3F4756]">
                Có sẵn file Excel danh sách cắt?
              </span>
              <Link
                href="/bang-cat-bao-gia"
                className="inline-flex items-center gap-1 whitespace-nowrap font-bold text-[#004C97] hover:text-[#0A6ED1] hover:underline"
              >
                Dán vào bảng cắt 1D <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Direct Warehouse Location & Visit Card */}
          <div className="rounded-2xl border border-[#C6DCF4] bg-gradient-to-br from-[#F4F7FB] to-[#E6F0FA]/70 p-3.5 sm:p-4">
            <div className="flex items-start gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#002F6C] text-white">
                <MapPin className="h-4.5 w-4.5 text-[#7CC0FF]" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#004C97]">
                  Kho giao nhận &amp; Cắt trực tiếp • {COMPANY_INFO.plusCode}
                </div>
                <div className="mt-0.5 text-xs font-semibold leading-snug text-[#002F6C]">
                  {COMPANY_INFO.address}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[11px] text-[#647082]">
                  <Clock className="h-3 w-3 shrink-0 text-[#0A6ED1]" />
                  <span>{COMPANY_INFO.workingHours}</span>
                </div>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#004C97] px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#002F6C] sm:px-3 sm:text-xs"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" />
                Chỉ đường Maps
              </a>
              <Link
                href="/gioi-thieu"
                className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#C8D7E8] bg-white px-2.5 text-[11.5px] font-semibold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#F4F7FB] sm:px-3 sm:text-xs"
              >
                Xem đủ 14 ảnh
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#0A6ED1]" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Real Warehouse Photos */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 p-2 sm:p-4">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between rounded-t-xl border-b border-white/10 bg-[#002F6C] px-4 py-3 text-white">
            <div className="min-w-0 pr-3">
              <div className="truncate text-xs font-bold sm:text-sm">
                {currentSlide.title}
              </div>
              <div className="text-[11px] text-sky-300">
                {currentSlide.tag} • Ảnh {activeSlideIdx + 1} /{" "}
                {WAREHOUSE_SLIDES.length} — Kho xưởng TTI Biên Hòa
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-red-600 cursor-pointer"
              aria-label="Đóng xem ảnh"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center overflow-hidden bg-slate-900 p-3">
            <button
              type="button"
              onClick={prevSlide}
              className="absolute left-3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#004C97] sm:flex cursor-pointer"
              aria-label="Ảnh trước"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={currentSlide.src}
              alt={currentSlide.title}
              className="max-h-[65dvh] max-w-full rounded-lg object-contain sm:max-h-[72vh]"
            />
            <button
              type="button"
              onClick={nextSlide}
              className="absolute right-3 z-10 hidden h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-[#004C97] sm:flex cursor-pointer"
              aria-label="Ảnh tiếp theo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <div className="pb-safe mx-auto w-full max-w-5xl rounded-b-xl bg-[#002F6C] px-4 py-3 text-center text-xs text-blue-100">
            <p>{currentSlide.caption}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
              <button
                type="button"
                onClick={prevSlide}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg bg-white/15 text-xs font-bold text-white"
              >
                <ChevronLeft className="h-4 w-4" /> Ảnh trước
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg bg-white/15 text-xs font-bold text-white"
              >
                Ảnh tiếp <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
