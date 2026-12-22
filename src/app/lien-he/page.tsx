import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  FileText,
  Clock,
  Navigation,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { QuickQuoteForm } from "@/components/catalog/QuickQuoteForm";
import { GoogleMapsEmbed } from "@/components/company/GoogleMapsEmbed";

export const metadata: Metadata = {
  title: "Liên Hệ B2B & Bản Đồ Kho Xưởng Nhôm Định Hình TTI Việt Nam",
  description:
    "Liên hệ CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM (MST: 3603753506) tại TP. Biên Hòa, Đồng Nai. Chỉ đường Google Maps, Hotline/Zalo: 0879 176 529 (Mrs. Châu) | 0905 107 529 (Mrs. Trầm).",
  alternates: {
    canonical: "/lien-he",
  },
  openGraph: {
    title: "Liên Hệ B2B & Kho Nhôm Định Hình Biên Hòa | TTI Việt Nam",
    description:
      "Số 29, Tổ 23, KP. Ông Hường, P. Trảng Dài, TP. Biên Hòa, Đồng Nai. Hotline/Zalo: 0879 176 529 (Mrs. Châu) | 0905 107 529 (Mrs. Trầm).",
    url: "/lien-he",
  },
};

export default function ContactPage() {
  return (
    <div>
      {/* Industrial Blueprint Header */}
      <section className="bg-industrial-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">Liên hệ B2B</span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                THÔNG TIN PHÁP NHÂN &amp; PHÒNG KINH DOANH
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Liên Hệ {COMPANY_INFO.name}
              </h1>
            </div>

            <a
              href={COMPANY_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#0A6ED1] to-[#0EA5E9] px-4 text-xs font-bold text-white shadow-sm hover:from-[#0369A1] hover:to-[#0A6ED1]"
            >
              <Navigation className="h-4 w-4" />
              Chỉ Đường Google Maps
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Legal & Direct Contact Details */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#004C97]" />
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Tên doanh nghiệp
                  </div>
                  <div className="mt-0.5 font-extrabold text-slate-900">
                    {COMPANY_INFO.name}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-[#004C97]">
                    Mã số thuế: {COMPANY_INFO.taxCode}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0A6ED1]" />
                <div>
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Trụ sở &amp; Kho giao nhận
                  </div>
                  <div className="mt-0.5 text-sm text-slate-800">
                    {COMPANY_INFO.address}
                  </div>
                  <a
                    href={COMPANY_INFO.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#004C97] hover:underline"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Xem vị trí trên Google Maps ({COMPANY_INFO.plusCode})
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#004C97]" />
                <div className="text-sm">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Email nhận báo giá
                  </div>
                  <a
                    href={`mailto:${COMPANY_INFO.quoteEmail}`}
                    className="mt-0.5 block font-bold text-[#004C97] hover:underline"
                  >
                    {COMPANY_INFO.quoteEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#004C97]" />
                <div className="text-sm">
                  <div className="text-[11px] font-bold uppercase text-slate-500">
                    Email hóa đơn điện tử
                  </div>
                  <a
                    href={`mailto:${COMPANY_INFO.invoiceEmail}`}
                    className="mt-0.5 block font-medium text-slate-800 hover:underline"
                  >
                    {COMPANY_INFO.invoiceEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                <div className="text-sm text-slate-700">
                  {COMPANY_INFO.workingHours}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {COMPANY_INFO.hotlines.map((h) => (
                <div
                  key={h.tel}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                >
                  <div>
                    <div className="text-xs text-slate-500">
                      Hotline / Zalo ({h.label})
                    </div>
                    <a
                      href={`tel:${h.tel}`}
                      className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-lg font-extrabold text-[#004C97]"
                    >
                      <Phone className="h-4 w-4 text-[#0A6ED1]" />
                      {h.phone}
                    </a>
                  </div>
                  <a
                    href={h.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-gradient-to-r from-[#004C97] to-[#0A6ED1] px-3.5 py-2 text-xs font-bold text-white hover:from-[#003F7F] hover:to-[#0369A1]"
                  >
                    Chat Zalo
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Contact / Quick Quote Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="text-lg font-extrabold text-slate-900">
              Gửi Yêu Cầu Báo Giá Hoặc Tư Vấn Kỹ Thuật
            </h2>
            <p className="mt-1 mb-5 text-xs text-slate-500">
              Nếu quý khách đã có danh sách nhiều kích thước cắt, hãy dùng{" "}
              <Link
                href="/bang-cat-bao-gia"
                className="font-bold text-[#004C97] underline"
              >
                Công cụ bảng cắt nhôm Pro
              </Link>{" "}
              để tối ưu cây 6m tự động.
            </p>
            <QuickQuoteForm />
          </div>
        </div>

        {/* Full-Width Interactive Google Maps Embed + Real Warehouse Photo Reference */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <GoogleMapsEmbed heightClass="h-[400px]" />
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-4 flex flex-col">
            <img
              src="/images/factory/tti-warehouse-wide.jpg"
              alt="Kho xưởng thực tế CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM tại Biên Hòa"
              className="h-56 w-full object-cover"
            />
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase text-[#004C97]">
                  KHO HÀNG TRỰC TIẾP TẠI BIÊN HÒA
                </div>
                <h3 className="mt-1 text-base font-extrabold text-slate-900">
                  Hỗ trợ khách đến xem mẫu &amp; nhận hàng trực tiếp
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Quý khách hàng, kỹ sư và tài xế xe tải có thể mở Google Maps
                  đi thẳng tới kho số 29, Tổ 23, KP. Ông Hường, P. Trảng Dài để
                  kiểm tra mặt cắt nhôm 6063-T5 và bốc hàng nhanh chóng.
                </p>
              </div>
              <Link
                href="/gioi-thieu"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-[#004C97] bg-[#E6F0FA] px-4 text-xs font-bold text-[#004C97] hover:bg-[#DBEAFE]"
              >
                Xem 14 ảnh thực tế kho xưởng TTI →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
