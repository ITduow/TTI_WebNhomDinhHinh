"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  Scissors,
  Phone,
  Mail,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  MapPin,
  Layers,
  Wrench,
} from "lucide-react";
import { ACCESSORY_CATEGORIES, COMPANY_INFO, SERIES_LIST } from "@/lib/constants";
import {
  useCuttingListStore,
  summarizeCuttingList,
} from "@/store/cutting-list-store";
import { formatNumber } from "@/lib/utils";
import { TtiLogo } from "@/components/brand/TtiLogo";

interface SearchProfileHit {
  id: string;
  sku: string;
  slug: string;
  name: string;
  series: string;
  slotWidthMm: number;
  weightPerMeterKg: number;
  images: string[];
}

interface SearchAccessoryHit {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  unit: string;
}

const MEGA_SERIES = [
  {
    code: "15-20",
    label: "Hệ 15 & Hệ 20",
    meta: "Rãnh 6mm • 10x30, 15x30, 20x20, 20x40",
    href: "/nhom-dinh-hinh/he-20",
    img: "/images/profiles/20x20/section.png",
  },
  {
    code: "30",
    label: "Hệ 30 Tiêu Chuẩn",
    meta: "Rãnh 8mm • 30x30A/AB/B/H1.8, 30x60B",
    href: "/nhom-dinh-hinh/he-30",
    img: "/images/profiles/30x30b/section.png",
  },
  {
    code: "40",
    label: "Hệ 40 Tự Động Hóa",
    meta: "Rãnh 8mm • 40x40A/B/H, 40x60F, 40x80H",
    href: "/nhom-dinh-hinh/he-40",
    img: "/images/profiles/40x40b/section.png",
  },
  {
    code: "45-50",
    label: "Hệ 45 & Hệ 50 (EU)",
    meta: "Rãnh 10mm • 45x45, 50x50 (M8/M10)",
    href: "/nhom-dinh-hinh/he-45",
    img: "/images/profiles/45x45/section.png",
  },
  {
    code: "60-80",
    label: "Hệ 60 & Hệ 80 Tải Nặng",
    meta: "Rãnh 8mm • 60x60, 60x60H, 80x80H2.5/H4.0",
    href: "/nhom-dinh-hinh/he-80",
    img: "/images/profiles/80x80h2-5/section.png",
  },
  {
    code: "khac",
    label: "Ống D28, Góc V & Máng điện",
    meta: "Chuyên dụng • D28, V30/40/50, MĐ 25x50, 40x80",
    href: "/nhom-dinh-hinh/he-khac",
    img: "/images/profiles/v30x3/section.png",
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"profiles" | "accessories" | null>(
    null
  );
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const items = useCuttingListStore((s) => s.items);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);

  const [query, setQuery] = useState("");
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [results, setResults] = useState<{
    profiles: SearchProfileHit[];
    accessories: SearchAccessoryHit[];
  }>({ profiles: [], accessories: [] });

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    setSearchModalOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchModalOpen(false);
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA" &&
        document.activeElement?.tagName !== "SELECT"
      ) {
        e.preventDefault();
        e.stopPropagation();
        setQuery("");
        setTimeout(() => setSearchModalOpen(true), 0);
      }
    };
    const onOpenSearch = () => {
      setMobileMenuOpen(false);
      setOpenMenu(null);
      setSearchModalOpen(true);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("tti:open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("tti:open-search", onOpenSearch);
    };
  }, []);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  useEffect(() => {
    if (!searchModalOpen) return;
    const timer = setTimeout(async () => {
      setLoadingSearch(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          setResults({
            profiles: data.profiles || [],
            accessories: data.accessories || [],
          });
        }
      } catch {
        // silent
      } finally {
        setLoadingSearch(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [query, searchModalOpen]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchModalOpen(false);
    router.push(`/nhom-dinh-hinh?q=${encodeURIComponent(query.trim())}`);
  };

  const itemCount = mounted ? items.length : 0;
  const totalMeters = mounted ? summarizeCuttingList(items).totalMeters : 0;

  return (
    <>
      <header
        ref={headerRef}
        onMouseLeave={() => setOpenMenu(null)}
        className="sticky top-0 z-40 border-b border-[#D8E1EC] bg-white shadow-[0_1px_8px_rgba(0,47,108,0.05)]"
      >
        {/* Top Corporate Bar — Exact TTI Logo Deep Sapphire (#002F6C) */}
        <div className="bg-[#002F6C] text-blue-100">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="truncate font-semibold tracking-tight text-white sm:hidden">
                {COMPANY_INFO.shortName} • MST {COMPANY_INFO.taxCode}
              </span>
              <span className="hidden font-semibold tracking-tight text-white sm:inline">
                {COMPANY_INFO.name}
              </span>
              <span className="hidden text-blue-400/50 md:inline">|</span>
              <span className="hidden font-mono text-blue-200 md:inline">
                MST {COMPANY_INFO.taxCode}
              </span>
              <span className="hidden text-blue-400/50 lg:inline">|</span>
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1 font-medium text-blue-100 hover:text-white hover:underline lg:inline-flex"
              >
                <MapPin className="h-3 w-3 text-[#66B2FF]" />
                Kho Trảng Dài, Biên Hòa
              </a>
            </div>

            <div className="flex shrink-0 items-center gap-x-4 font-medium">
              <a
                href={`tel:${COMPANY_INFO.hotlines[0].tel}`}
                className="inline-flex items-center gap-1 text-white hover:text-[#99CCFF]"
              >
                <Phone className="h-3 w-3 text-[#66B2FF]" />
                <span className="font-mono font-semibold">
                  {COMPANY_INFO.hotlines[0].phone}
                </span>
                <span className="hidden text-blue-200 sm:inline">
                  {`(${COMPANY_INFO.hotlines[0].label})`}
                </span>
              </a>
              <a
                href={`tel:${COMPANY_INFO.hotlines[1].tel}`}
                className="hidden items-center gap-1 text-white hover:text-[#99CCFF] md:inline-flex"
              >
                <span className="font-mono font-semibold">
                  {COMPANY_INFO.hotlines[1].phone}
                </span>
                <span className="text-blue-200">
                  {`(${COMPANY_INFO.hotlines[1].label})`}
                </span>
              </a>
              <a
                href={`mailto:${COMPANY_INFO.quoteEmail}`}
                className="hidden items-center gap-1 text-blue-200 hover:text-white xl:inline-flex"
              >
                <Mail className="h-3 w-3 text-[#66B2FF]" />
                {COMPANY_INFO.quoteEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Main Navigation Row */}
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:gap-4 sm:px-4">
          <Link href="/" className="flex shrink-0 items-center">
            <TtiLogo variant="light" className="h-9 w-auto sm:h-11 lg:h-12" />
          </Link>

          {/* Center Mega-Menu Navigation */}
          <nav className="hidden h-full items-stretch gap-1 lg:flex">
            {/* Mega-Menu Trigger 1: Nhôm Định Hình */}
            <div
              className="flex items-stretch"
              onMouseEnter={() => setOpenMenu("profiles")}
            >
              <Link
                href="/nhom-dinh-hinh"
                className={`relative inline-flex items-center gap-1.5 px-4 text-[13.5px] font-semibold transition-colors ${
                  pathname.startsWith("/nhom-dinh-hinh") ||
                  pathname.startsWith("/san-pham") ||
                  openMenu === "profiles"
                    ? "text-[#004C97]"
                    : "text-[#3F4756] hover:text-[#004C97]"
                }`}
              >
                Nhôm định hình
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === "profiles"
                      ? "rotate-180 text-[#0A6ED1]"
                      : "text-slate-400"
                  }`}
                />
                {(pathname.startsWith("/nhom-dinh-hinh") ||
                  pathname.startsWith("/san-pham") ||
                  openMenu === "profiles") && (
                  <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-[#0A6ED1]" />
                )}
              </Link>
            </div>

            {/* Mega-Menu Trigger 2: Phụ Kiện */}
            <div
              className="relative flex items-stretch"
              onMouseEnter={() => setOpenMenu("accessories")}
            >
              <Link
                href="/phu-kien"
                className={`relative inline-flex items-center gap-1.5 px-4 text-[13.5px] font-semibold transition-colors ${
                  pathname.startsWith("/phu-kien") || openMenu === "accessories"
                    ? "text-[#004C97]"
                    : "text-[#3F4756] hover:text-[#004C97]"
                }`}
              >
                Phụ kiện lắp ráp
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${
                    openMenu === "accessories"
                      ? "rotate-180 text-[#0A6ED1]"
                      : "text-slate-400"
                  }`}
                />
                {(pathname.startsWith("/phu-kien") ||
                  openMenu === "accessories") && (
                  <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-[#0A6ED1]" />
                )}
              </Link>

              {openMenu === "accessories" && (
                <div className="absolute left-0 top-full z-50 w-72 overflow-hidden rounded-b-xl border border-[#D8E1EC] bg-white shadow-xl shadow-[#002F6C]/10">
                  <div className="border-b border-[#E5ECF4] bg-[#F4F7FB] px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#004C97]">
                    Phụ kiện rãnh 6 / 8 / 10mm
                  </div>
                  <div className="divide-y divide-slate-100">
                    {ACCESSORY_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.code}
                        href={`/phu-kien?category=${cat.code}`}
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#3F4756] transition-colors hover:bg-[#E6F0FA] hover:text-[#004C97]"
                      >
                        <span>{cat.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                      </Link>
                    ))}
                  </div>
                  <div className="border-t border-[#E5ECF4] bg-[#F4F7FB] p-2.5">
                    <Link
                      href="/phu-kien"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-center gap-1 text-xs font-bold text-[#004C97] hover:underline"
                    >
                      Xem toàn bộ 17 phụ kiện{" "}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {[
              { href: "/bang-cat-bao-gia", label: "Bảng cắt 1D" },
              { href: "/kien-thuc", label: "Kiến thức" },
              { href: "/gioi-thieu", label: "Kho xưởng" },
              { href: "/lien-he", label: "Liên hệ" },
            ].map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setOpenMenu(null)}
                  className={`relative inline-flex items-center px-3.5 text-[13.5px] font-semibold transition-colors ${
                    active
                      ? "text-[#004C97]"
                      : "text-[#3F4756] hover:text-[#004C97]"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-[#0A6ED1]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Cluster — 100% TTI Logo Palette */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="inline-flex h-9.5 w-9.5 items-center justify-center gap-2 rounded-lg border border-[#D8E1EC] bg-[#F4F7FB] text-xs font-medium text-[#3F4756] transition-colors hover:border-[#004C97] hover:bg-white hover:text-[#004C97] sm:h-10 sm:w-auto sm:px-3.5 cursor-pointer"
              aria-label="Tra nhanh mã nhôm"
            >
              <Search className="h-4 w-4 text-[#004C97]" />
              <span className="hidden sm:inline">Tra mã nhanh</span>
              <kbd className="hidden rounded border border-[#CBD7E6] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#647082] md:inline">
                /
              </kbd>
            </button>

            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex h-9.5 items-center overflow-hidden rounded-lg bg-[#004C97] text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0A6ED1] sm:h-10 cursor-pointer"
              aria-label="Mở danh sách cắt"
            >
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5">
                <Scissors className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Bảng cắt</span>
              </span>
              <span className="flex h-full items-center gap-1.5 bg-[#002F6C] px-2.5 font-mono text-[11px] font-bold tabular-nums text-white sm:px-3">
                <span>{itemCount}</span>
                {totalMeters > 0 && (
                  <span className="hidden text-blue-200 xl:inline">
                    • {formatNumber(totalMeters, 1)}m
                  </span>
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-lg border border-[#D8E1EC] text-[#3F4756] hover:bg-[#F4F7FB] sm:h-10 sm:w-10 lg:hidden cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Engineering Mega-Menu */}
        {openMenu === "profiles" && (
          <div className="hidden border-t border-[#D8E1EC] bg-white shadow-2xl shadow-[#002F6C]/10 lg:block">
            <div className="mx-auto grid max-w-7xl grid-cols-12 divide-x divide-[#E5ECF4] px-4 py-6">
              <div className="col-span-6 pr-6">
                <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#004C97]">
                  Tra cứu theo Hệ tiết diện (6063-T5)
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {MEGA_SERIES.map((s) => (
                    <Link
                      key={s.code}
                      href={s.href}
                      onClick={() => setOpenMenu(null)}
                      className="group flex items-center gap-3 rounded-xl border border-[#E5ECF4] bg-white p-2.5 transition-all hover:border-[#004C97] hover:bg-[#F4F7FB]"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white p-1">
                        <img
                          src={s.img}
                          alt={s.label}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#002F6C] group-hover:text-[#004C97]">
                          {s.label}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[10px] text-[#647082]">
                          {s.meta}
                        </div>
                      </div>
                    </Link>
                  ))}
                  <Link
                    href="/nhom-dinh-hinh"
                    onClick={() => setOpenMenu(null)}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#004C97]/40 bg-[#E6F0FA] p-2.5 text-xs font-bold text-[#004C97] hover:bg-[#D5E6F7]"
                  >
                    Xem toàn bộ 87 mã nhôm định hình <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="col-span-3 px-6">
                <div className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-[#004C97]">
                  Lọc theo thông số kỹ thuật
                </div>
                <div className="space-y-4">
                  <div>
                    <div className="mb-1.5 text-xs font-bold text-[#002F6C]">
                      Kích thước rãnh T
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[6, 8, 10].map((slot) => (
                        <Link
                          key={slot}
                          href={`/nhom-dinh-hinh?slot=${slot}`}
                          onClick={() => setOpenMenu(null)}
                          className="rounded-lg border border-[#CBD7E6] bg-white px-2.5 py-1 font-mono text-xs font-semibold text-[#3F4756] hover:border-[#004C97] hover:bg-[#E6F0FA] hover:text-[#004C97]"
                        >
                          Rãnh {slot}mm
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-xs font-bold text-[#002F6C]">
                      Phân loại tải trọng
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { code: "A", label: "Loại A" },
                        { code: "AB", label: "Loại AB" },
                        { code: "B", label: "Loại B" },
                        { code: "H", label: "Loại H (Nặng)" },
                      ].map((g) => (
                        <Link
                          key={g.code}
                          href={`/nhom-dinh-hinh?grade=${g.code}`}
                          onClick={() => setOpenMenu(null)}
                          className="rounded-lg border border-[#CBD7E6] bg-white px-2.5 py-1 text-xs font-semibold text-[#3F4756] hover:border-[#004C97] hover:bg-[#E6F0FA] hover:text-[#004C97]"
                        >
                          {g.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-3 pl-6">
                <div className="overflow-hidden rounded-xl border border-[#D8E1EC] bg-[#F4F7FB]">
                  <img
                    src="/images/brand/tti-brand-banner.jpg"
                    alt="TTI Industrial - Nhôm Định Hình"
                    className="h-28 w-full object-cover"
                  />
                  <div className="p-3.5">
                    <div className="text-xs font-bold text-[#002F6C]">
                      Công cụ Bảng Cắt 1D &amp; Báo Giá
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#647082]">
                      Nhập hoặc dán từ Excel để tối ưu cây 6m có tính mạch cắt
                      và nhận báo giá VAT.
                    </p>
                    <Link
                      href="/bang-cat-bao-gia"
                      onClick={() => setOpenMenu(null)}
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#004C97] hover:underline"
                    >
                      Mở Công cụ Bảng Cắt <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/bang-tra-trong-luong"
                      onClick={() => setOpenMenu(null)}
                      className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#3F4756] hover:text-[#004C97] hover:underline"
                    >
                      Bảng tra trọng lượng 87 mã 6063-T5 <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Mobile Navigation Panel */}
        {mobileMenuOpen && (
          <div className="max-h-[calc(100dvh-105px)] overflow-y-auto border-t border-[#D8E1EC] bg-[#F4F7FB] px-3.5 py-4 lg:hidden">
            <div className="flex flex-col divide-y divide-slate-200 overflow-hidden rounded-xl border border-[#D8E1EC] bg-white">
              {[
                { href: "/nhom-dinh-hinh", label: "Catalog 87 Mã Nhôm Định Hình" },
                { href: "/phu-kien", label: "Phụ Kiện Lắp Ráp Đồng Bộ" },
                { href: "/bang-cat-bao-gia", label: "Công Cụ Bảng Cắt 1D & Báo Giá" },
                { href: "/bang-tra-trong-luong", label: "Bảng Tra Trọng Lượng 87 Mã 6063-T5" },
                { href: "/kien-thuc", label: "Kiến Thức Kỹ Thuật Nhôm Định Hình" },
                { href: "/gioi-thieu", label: "Kho Xưởng Biên Hòa & Năng Lực" },
                { href: "/lien-he", label: "Liên Hệ B2B & Google Maps" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[46px] items-center justify-between px-4 py-3 text-sm font-semibold text-[#002F6C] hover:bg-[#E6F0FA]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#004C97]" />
                </Link>
              ))}
            </div>

            {/* Quick 9 Series Grid on Mobile */}
            <div className="mt-4">
              <div className="mb-2 px-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#647082]">
                Chọn nhanh theo Hệ nhôm
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SERIES_LIST.map((s) => (
                  <Link
                    key={s.code}
                    href={`/nhom-dinh-hinh/${s.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex flex-col rounded-lg border border-[#DCE5F0] bg-white px-2.5 py-2 text-center transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA]"
                  >
                    <span className="text-xs font-bold text-[#002F6C]">
                      {s.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#647082]">
                      {s.slotLabel}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Direct Hotlines & Google Maps in Mobile Menu */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              {COMPANY_INFO.hotlines.map((h) => (
                <a
                  key={h.tel}
                  href={h.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col rounded-xl border border-[#C6DCF4] bg-white px-3 py-2.5"
                >
                  <span className="text-[10px] font-semibold text-[#647082]">
                    Zalo {h.label}
                  </span>
                  <span className="mt-0.5 font-mono text-xs font-bold text-[#004C97]">
                    {h.phone}
                  </span>
                </a>
              ))}
            </div>
            <a
              href={COMPANY_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#002F6C] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <MapPin className="h-3.5 w-3.5 text-[#7CC0FF]" />
              Chỉ đường Kho TTI Biên Hòa (Google Maps)
            </a>
          </div>
        )}
      </header>

      {/* Instant SKU Search Modal */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#002F6C]/45 p-4 pt-16 backdrop-blur-[2px] sm:pt-24">
          <div
            className="fixed inset-0"
            onClick={() => setSearchModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl overflow-hidden rounded-xl border border-[#D8E1EC] bg-white shadow-2xl">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center border-b border-[#E5ECF4] px-4 py-3.5"
            >
              <Search className="mr-3 h-4 w-4 shrink-0 text-[#004C97]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Nhập mã nhôm (30x30B, 40x80H, 45x45), rãnh 8 hoặc phụ kiện..."
                className="w-full text-base text-[#1E293B] placeholder:text-slate-400 focus:outline-none sm:text-sm"
              />
              {loadingSearch && (
                <span className="mr-2 shrink-0 whitespace-nowrap font-mono text-[11px] text-[#004C97]">
                  Đang tra...
                </span>
              )}
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded border border-[#D8E1EC] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#647082] hover:bg-[#F4F7FB] cursor-pointer"
              >
                ESC
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-[#F4F7FB] px-4 py-2 text-[11px]">
              <span className="font-semibold text-[#647082]">Tra nhanh:</span>
              {["30x30B", "30x60B", "40x40B", "45x45", "80x80H2.5", "rãnh 8"].map(
                (hint) => (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => setQuery(hint)}
                    className="rounded border border-[#CBD7E6] bg-white px-2 py-0.5 font-mono font-semibold text-[#004C97] hover:border-[#004C97] cursor-pointer"
                  >
                    {hint}
                  </button>
                )
              )}
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {results.profiles.length === 0 &&
              results.accessories.length === 0 &&
              !loadingSearch ? (
                <div className="px-4 py-8 text-center text-xs text-slate-500">
                  Không tìm thấy mã khớp với &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <>
                  {results.profiles.map((p) => (
                    <Link
                      key={p.id}
                      href={`/san-pham/${p.slug}`}
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#F4F7FB]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                          {p.images?.[1] || p.images?.[0] ? (
                            <img
                              src={p.images?.[1] || p.images?.[0]}
                              alt={p.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Layers className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#002F6C]">
                            {p.name}
                          </div>
                          <div className="font-mono text-[11px] text-[#647082]">
                            Hệ {p.series} • Rãnh {p.slotWidthMm}mm •{" "}
                            {formatNumber(p.weightPerMeterKg, 2)} kg/m
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#004C97]" />
                    </Link>
                  ))}

                  {results.accessories.map((acc) => (
                    <Link
                      key={acc.id}
                      href={`/phu-kien/${acc.slug}`}
                      onClick={() => setSearchModalOpen(false)}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 transition-colors hover:bg-[#F4F7FB]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F0FA] text-[#004C97]">
                          <Wrench className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-[#002F6C]">
                            {acc.name}
                          </div>
                          <div className="font-mono text-[11px] text-[#647082]">
                            Phụ kiện • {acc.sku} • ĐVT: {acc.unit}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#004C97]" />
                    </Link>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
