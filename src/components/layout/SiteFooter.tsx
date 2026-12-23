"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, FileText, ShieldCheck, ArrowUpRight } from "lucide-react";
import { COMPANY_INFO, SERIES_LIST } from "@/lib/constants";
import { TtiLogo } from "@/components/brand/TtiLogo";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t-4 border-[#0A6ED1] bg-[#002F6C] pb-[72px] text-blue-100 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-4">
              <TtiLogo variant="dark" className="h-11 w-auto" />
              <div className="border-l border-white/20 pl-4">
                <div className="text-sm font-bold text-white">
                  {COMPANY_INFO.name}
                </div>
                <div className="mt-0.5 font-mono text-xs text-blue-200">
                  MST: {COMPANY_INFO.taxCode}
                </div>
              </div>
            </div>

            <p className="mt-4 max-w-md text-xs leading-relaxed text-blue-100/80">
              Cung ứng chuyên biệt Nhôm Định Hình Công Nghiệp hợp kim 6063-T5
              (Hệ 15 đến Hệ 80) và Phụ kiện lắp ráp đồng bộ. Hỗ trợ cắt lẻ theo
              PO chính xác, đóng gói ghi mã kiện và giao nhanh các KCN.
            </p>

            <div className="mt-5 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7CC0FF]" />
                <div>
                  <span className="text-white">{COMPANY_INFO.address}</span>
                  <div>
                    <a
                      href={COMPANY_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-semibold text-[#7CC0FF] hover:text-white hover:underline"
                    >
                      Mở chỉ đường Google Maps ({COMPANY_INFO.plusCode})
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#7CC0FF]" />
                <span>
                  Báo giá:{" "}
                  <a
                    href={`mailto:${COMPANY_INFO.quoteEmail}`}
                    className="font-semibold text-white hover:underline"
                  >
                    {COMPANY_INFO.quoteEmail}
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-[#7CC0FF]" />
                <span>
                  Hóa đơn điện tử:{" "}
                  <a
                    href={`mailto:${COMPANY_INFO.invoiceEmail}`}
                    className="text-blue-100 hover:text-white"
                  >
                    {COMPANY_INFO.invoiceEmail}
                  </a>
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-200">
              Danh mục hệ nhôm
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-1.5 text-xs">
              {SERIES_LIST.map((s) => (
                <li key={s.code}>
                  <Link
                    href={`/nhom-dinh-hinh/${s.slug}`}
                    className="block py-1 text-blue-100/90 transition-colors hover:text-white"
                  >
                    <span className="font-semibold">{s.label}</span>{" "}
                    <span className="text-blue-300/70">({s.slotLabel})</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1 border-t border-white/15 pt-4 text-xs">
              <Link
                href="/phu-kien"
                className="flex items-center justify-between py-1 text-blue-100 hover:text-white"
              >
                <span>Phụ kiện lắp ráp đồng bộ</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-blue-300" />
              </Link>
              <Link
                href="/bang-cat-bao-gia"
                className="flex items-center justify-between py-1 font-semibold text-[#7CC0FF] hover:text-white"
              >
                <span>Công cụ Bảng cắt 1D</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/bang-tra-trong-luong"
                className="flex items-center justify-between py-1 text-blue-100 hover:text-white"
              >
                <span>Bảng tra trọng lượng 87 mã</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-blue-300" />
              </Link>
              <Link
                href="/kien-thuc"
                className="flex items-center justify-between py-1 text-blue-100 hover:text-white"
              >
                <span>Kiến thức kỹ thuật 6063-T5</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-blue-300" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-blue-200">
              Kinh doanh B2B (Hotline / Zalo)
            </h3>
            <div className="mt-4 space-y-2.5">
              {COMPANY_INFO.hotlines.map((h) => (
                <div
                  key={h.tel}
                  className="flex items-center justify-between rounded-xl border border-white/15 bg-white/8 px-4 py-3"
                >
                  <div>
                    <div className="text-[11px] text-blue-200">
                      Phụ trách: <strong className="text-white">{h.label}</strong>
                    </div>
                    <a
                      href={`tel:${h.tel}`}
                      className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-base font-bold text-white hover:text-[#7CC0FF]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#7CC0FF]" />
                      {h.phone}
                    </a>
                  </div>
                  <a
                    href={h.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-[#0A6ED1] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1982EC]"
                  >
                    Zalo
                  </a>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-blue-200/75">
              {COMPANY_INFO.workingHours}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 bg-[#002252]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-blue-200/80">
          <div>
            © {new Date().getFullYear()} {COMPANY_INFO.name} — MST{" "}
            {COMPANY_INFO.taxCode}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/bang-tra-trong-luong" className="hover:text-white">
              Bảng tra kg/m
            </Link>
            <Link href="/kien-thuc" className="hover:text-white">
              Kiến thức
            </Link>
            <Link href="/gioi-thieu" className="hover:text-white">
              Kho xưởng
            </Link>
            <Link href="/lien-he" className="hover:text-white">
              Liên hệ
            </Link>
            <a
              href={COMPANY_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white"
            >
              Google Maps
            </a>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1 text-blue-200/70 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Quản trị
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
