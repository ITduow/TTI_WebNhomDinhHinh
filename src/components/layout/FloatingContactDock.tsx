"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, MapPin, X, Search, Scissors } from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import {
  useCuttingListStore,
  summarizeCuttingList,
} from "@/store/cutting-list-store";
import { formatNumber } from "@/lib/utils";

export function FloatingContactDock() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const items = useCuttingListStore((s) => s.items);
  const openDrawer = useCuttingListStore((s) => s.openDrawer);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const itemCount = mounted ? items.length : 0;
  const totalMeters = mounted ? summarizeCuttingList(items).totalMeters : 0;

  const triggerSearchModal = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent("tti:open-search"));
  };

  return (
    <>
      {/* Shared Quick Contact Popup (Desktop floating + Mobile bottom bar) */}
      {open && (
        <>
          <div
            className="print:hidden fixed inset-0 z-40 bg-[#002F6C]/30 lg:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="print:hidden fixed bottom-[76px] left-3 right-3 z-50 mx-auto max-w-sm overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-2xl lg:bottom-20 lg:left-auto lg:right-5 lg:mx-0 lg:w-68">
            <div className="flex items-center justify-between bg-[#002F6C] px-4 py-3 text-white">
              <div>
                <div className="text-xs font-extrabold">Hỗ Trợ Nhanh TTI B2B</div>
                <div className="text-[10px] text-sky-300">
                  Phản hồi báo giá 15–30 phút
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Đóng hỗ trợ nhanh"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 p-3 text-xs">
              {COMPANY_INFO.hotlines.map((h) => (
                <div
                  key={h.tel}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE5F0] bg-[#F4F7FB] px-3 py-2.5"
                >
                  <div>
                    <div className="text-[10px] font-semibold text-[#647082]">
                      Hotline / Zalo ({h.label})
                    </div>
                    <a
                      href={`tel:${h.tel}`}
                      className="font-mono text-xs font-extrabold text-[#002F6C] hover:text-[#004C97]"
                    >
                      {h.phone}
                    </a>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${h.tel}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C8D7E8] bg-white text-[#004C97]"
                      aria-label={`Gọi ${h.label}`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={h.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center rounded-lg bg-[#004C97] px-2.5 text-[11px] font-bold text-white hover:bg-[#002F6C]"
                    >
                      Zalo
                    </a>
                  </div>
                </div>
              ))}
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[#DCE5F0] bg-white px-3 py-2 font-bold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#0A6ED1]" />
                Chỉ đường Kho Biên Hòa (Maps)
              </a>
            </div>
          </div>
        </>
      )}

      {/* Desktop Floating Pill (visible only >= lg after scrolling past Hero) */}
      {scrolled && (
        <div className="print:hidden fixed bottom-5 right-5 z-40 hidden lg:flex">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-sky-300/40 bg-[#002F6C] px-4 text-xs font-bold text-white shadow-xl transition-all hover:-translate-y-0.5 hover:bg-[#004C97] cursor-pointer"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
            </span>
            {open ? (
              <Phone className="h-4 w-4 text-sky-300" />
            ) : (
              <MessageCircle className="h-4 w-4 text-sky-300" />
            )}
            <span>Zalo / Maps TTI</span>
          </button>
        </div>
      )}

      {/* Unified Mobile & Tablet Bottom Action Bar (< lg) — Zero Floating Overlap */}
      <nav
        aria-label="Thao tác nhanh trên di động"
        className="print:hidden pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#DCE5F0] bg-white/98 px-2.5 pt-2 shadow-[0_-4px_18px_rgba(0,47,108,0.08)] backdrop-blur-xs lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition-colors cursor-pointer ${
              open
                ? "border-[#004C97] bg-[#E6F0FA] text-[#004C97]"
                : "border-[#DCE5F0] bg-[#F4F7FB] text-[#002F6C]"
            }`}
          >
            <MessageCircle className="h-4 w-4 text-[#0A6ED1]" />
            <span>Zalo / Gọi</span>
          </button>

          <button
            type="button"
            onClick={triggerSearchModal}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DCE5F0] bg-[#F4F7FB] px-2 text-xs font-bold text-[#002F6C] active:bg-[#E6F0FA] cursor-pointer"
          >
            <Search className="h-4 w-4 text-[#004C97]" />
            <span>Tra mã</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openDrawer();
            }}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#004C97] to-[#002F6C] px-2 text-xs font-bold text-white shadow-xs active:opacity-95 cursor-pointer"
          >
            <Scissors className="h-4 w-4 text-sky-200" />
            <span className="truncate">
              Cắt ({itemCount}
              {totalMeters > 0 ? `•${formatNumber(totalMeters, 0)}m` : ""})
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
