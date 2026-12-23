import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Scissors,
  Phone,
  Layers,
  ShieldCheck,
  Clock,
  Ruler,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { DEFAULT_OG_IMAGE, getSiteUrl, toAbsoluteUrl } from "@/lib/seo";
import { getAccessoriesFiltered, getFeaturedProfiles } from "@/lib/queries";
import { ProfileCard } from "@/components/catalog/ProfileCard";
import { AccessoryCard } from "@/components/catalog/AccessoryCard";
import { QuickQuoteForm } from "@/components/catalog/QuickQuoteForm";
import { HeroSkuFinder } from "@/components/home/HeroSkuFinder";
import { WarehouseShowcaseSection } from "@/components/home/WarehouseShowcaseSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Nhôm Định Hình Công Nghiệp 6063-T5 & Cắt Theo Quy Cách | ${COMPANY_INFO.shortName}`,
  description:
    "Kho 87 mã Nhôm Định Hình Công Nghiệp 6063-T5 (Hệ 15–80, Ống D28, Góc V, Máng điện) & phụ kiện rãnh 6/8/10mm tại Biên Hòa, Đồng Nai. Lập bảng cắt 1D & báo giá VAT trong 15–30 phút.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `Nhôm Định Hình Công Nghiệp 6063-T5 & Xưởng Cắt Biên Hòa | ${COMPANY_INFO.shortName}`,
    description:
      "Sẵn kho 87 mã nhôm 6063-T5 cây nguyên 6m, phụ kiện đồng bộ, cắt máy ±0.5mm & xuất hóa đơn VAT nhanh cho các KCN Đồng Nai, Bình Dương, TP.HCM.",
    url: "/",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "TTI Industrial — Nhôm Định Hình Công Nghiệp 6063-T5",
      },
    ],
  },
};

const HERO_SECTIONS = [
  {
    sku: "20x20",
    slot: "Rãnh 6mm",
    href: "/san-pham/nhom-dinh-hinh-20x20",
    image: "/images/profiles/20x20/section.png",
  },
  {
    sku: "30x30B",
    slot: "Rãnh 8mm",
    href: "/san-pham/nhom-dinh-hinh-30x30b",
    image: "/images/profiles/30x30b/section.png",
  },
  {
    sku: "40x40B",
    slot: "Rãnh 8mm",
    href: "/san-pham/nhom-dinh-hinh-40x40b",
    image: "/images/profiles/40x40b/section.png",
  },
  {
    sku: "80x80H2.5",
    slot: "Tải nặng",
    href: "/san-pham/nhom-dinh-hinh-80x80h2-5",
    image: "/images/profiles/80x80h2-5/section.png",
  },
];

const SERIES_DIRECTORY = [
  {
    index: "01",
    slot: "Rãnh 6mm",
    title: "Hệ 15 & Hệ 20",
    use: "Khung bảo vệ nhẹ, máy in 3D, gá jig đo kiểm linh kiện.",
    href: "/nhom-dinh-hinh/he-20",
    skus: ["10x30", "15x30", "20x20", "20x40", "20x60"],
    image: "/images/profiles/20x20/section.png",
  },
  {
    index: "02",
    slot: "Rãnh 8mm",
    title: "Hệ 30 Tiêu Chuẩn",
    use: "Bàn thao tác công nhân, vách phòng sạch, kệ để linh kiện.",
    href: "/nhom-dinh-hinh/he-30",
    skus: ["30x30A", "30x30AB", "30x30B", "30x30H1.8", "30x60B"],
    image: "/images/profiles/30x30b/section.png",
  },
  {
    index: "03",
    slot: "Rãnh 8mm",
    title: "Hệ 40 Tự Động Hóa",
    use: "Khung máy tự động, chân băng tải, buồng an toàn robot.",
    href: "/nhom-dinh-hinh/he-40",
    skus: ["40x40A", "40x40B", "40x40H", "40x80H"],
    image: "/images/profiles/40x40b/section.png",
  },
  {
    index: "04",
    slot: "Rãnh 10mm",
    title: "Hệ 45 & Hệ 50 (EU)",
    use: "Bu-lông M8/M10 chịu tải cao cho dây chuyền nhà máy FDI.",
    href: "/nhom-dinh-hinh/he-45",
    skus: ["45x45", "50x50"],
    image: "/images/profiles/45x45/section.png",
  },
  {
    index: "05",
    slot: "Tải nặng",
    title: "Hệ 60 & Hệ 80",
    use: "Chân máy CNC, bệ robot công nghiệp tải trọng lớn (đến 4.89 kg/m).",
    href: "/nhom-dinh-hinh/he-80",
    skus: ["60x60", "60x90B", "80x80H2.5", "80x80H4.0"],
    image: "/images/profiles/80x80h2-5/section.png",
  },
  {
    index: "06",
    slot: "Chuyên dụng",
    title: "Ống D28, Góc V & Máng điện",
    use: "Nhôm ống Lean D28, nhôm góc V30/40/50, máng điện MĐ 25x50, 40x80.",
    href: "/nhom-dinh-hinh/he-khac",
    skus: ["D28x1.2", "MD-40x80", "V40x3", "V50"],
    image: "/images/profiles/v30x3/section.png",
  },
];

const ORDER_STEPS = [
  {
    step: "01",
    title: "Tra cứu mã & lập bảng cắt",
    desc: "Chọn quy cách từ catalog hoặc dán thẳng danh sách từ Excel vào công cụ Bảng cắt 1D.",
  },
  {
    step: "02",
    title: "Tối ưu cây 6m & báo giá VAT",
    desc: "Phòng kinh doanh TTI kiểm tra tồn kho, tính tối ưu phôi và gửi báo giá trong 15–30 phút.",
  },
  {
    step: "03",
    title: "Cắt ±0.5mm & đánh mã từng bó",
    desc: "Cắt máy công nghiệp, khoan lỗ/taro theo bản vẽ, bọc màng PE và ghi rõ mã PO từng kiện.",
  },
  {
    step: "04",
    title: "Giao hàng KCN & xuất hóa đơn",
    desc: "Xe tải giao nhanh Đồng Nai, Bình Dương, TP.HCM hoặc gửi chành xe toàn quốc kèm VAT.",
  },
];

export default async function HomePage() {
  const [featuredProfiles, topAccessories] = await Promise.all([
    getFeaturedProfiles(8),
    getAccessoriesFiltered({ limit: 8 }),
  ]);

  const siteUrl = getSiteUrl();

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY_INFO.name,
    alternateName: COMPANY_INFO.shortName,
    url: siteUrl,
    logo: toAbsoluteUrl("/icon-512.png"),
    image: toAbsoluteUrl(DEFAULT_OG_IMAGE),
    taxID: COMPANY_INFO.taxCode,
    email: COMPANY_INFO.quoteEmail,
    telephone: `+84${COMPANY_INFO.hotlines[0].tel.slice(1)}`,
    hasMap: COMPANY_INFO.googleMapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Số 29, Tổ 23, Khu Phố Ông Hường, Phường Trảng Dài",
      addressLocality: "TP. Biên Hòa",
      addressRegion: "Đồng Nai",
      postalCode: "76163",
      addressCountry: "VN",
    },
    contactPoint: COMPANY_INFO.hotlines.map((h) => ({
      "@type": "ContactPoint",
      telephone: `+84${h.tel.slice(1)}`,
      contactType: "sales",
      contactOption: "TollFree",
      areaServed: "VN",
      availableLanguage: ["Vietnamese"],
      name: `${h.label} - Phòng Kinh Doanh TTI`,
    })),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `Nhôm Định Hình Công Nghiệp - ${COMPANY_INFO.shortName}`,
    url: siteUrl,
    inLanguage: "vi-VN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/nhom-dinh-hinh?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    "@id": `${siteUrl}/#localbusiness`,
    name: COMPANY_INFO.name,
    alternateName: "Kho Nhôm Định Hình Công Nghiệp TTI Việt Nam — Biên Hòa",
    url: siteUrl,
    logo: toAbsoluteUrl("/icon-512.png"),
    image: [
      toAbsoluteUrl("/images/factory/tti-warehouse-wide.jpg"),
      toAbsoluteUrl("/images/factory/tti-bandsaw-cutting.jpg"),
    ],
    telephone: `+84${COMPANY_INFO.hotlines[0].tel.slice(1)}`,
    email: COMPANY_INFO.quoteEmail,
    priceRange: "$$",
    hasMap: COMPANY_INFO.googleMapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Số 29, Tổ 23, Khu Phố Ông Hường, Phường Trảng Dài",
      addressLocality: "TP. Biên Hòa",
      addressRegion: "Đồng Nai",
      postalCode: "76163",
      addressCountry: "VN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 11.0055704,
      longitude: 106.8726042,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:00",
        closes: "17:00",
      },
    ],
    areaServed: [
      "TP. Biên Hòa, Đồng Nai",
      "KCN Amata, Đồng Nai",
      "KCN Biên Hòa 1 & 2",
      "KCN Long Thành & Nhơn Trạch",
      "Bình Dương (VSIP 1, VSIP 2, Sóng Thần)",
      "TP. Hồ Chí Minh (Khu Công Nghệ Cao)",
      "Long An & Toàn quốc",
    ],
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      {/* 1. LUMINOUS SAPPHIRE BRAND HERO (100% Harmonized with TTI Industrial Logo) */}
      <section className="bg-tti-hero border-b border-[#DCE5F0]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:gap-10 sm:py-12 lg:grid-cols-12 lg:items-center lg:py-16">
          {/* Left Column: Crisp Typography & Instant SKU Search */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C6DCF4] bg-[#E6F0FA] px-3 py-1 text-[10.5px] font-semibold tracking-wide text-[#004C97] sm:px-3.5 sm:text-[11px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0A6ED1]" />
              TTI INDUSTRIAL • KHO NHÔM BIÊN HÒA, ĐỒNG NAI
            </div>

            <h1 className="mt-4 text-balance text-[26px] font-bold leading-[1.18] tracking-[-0.025em] text-[#002F6C] sm:mt-5 sm:text-4xl lg:text-[40px] lg:leading-[1.15]">
              Nhôm định hình{" "}
              <span className="text-[#0A6ED1]">6063-T5</span> &amp; gia công cắt
              chuẩn cho nhà máy.
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#3F4756] sm:mt-4 sm:text-[15px]">
              Cung cấp đầy đủ Hệ 15 đến Hệ 80, phụ kiện rãnh 6/8/10mm đồng bộ và
              dịch vụ cắt lẻ theo danh sách PO. Sẵn kho cây nguyên 6m tại Trảng
              Dài, Biên Hòa — xuất hóa đơn VAT và giao nhanh các KCN phía Nam.
            </p>

            {/* Instant SKU Search Embedded in Hero */}
            <HeroSkuFinder />

            {/* Clean Sapphire Primary & Metallic Secondary CTAs */}
            <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/bang-cat-bao-gia"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#004C97] to-[#002F6C] px-5 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(0,47,108,0.45)] transition-all hover:from-[#0A6ED1] hover:to-[#004C97] sm:w-auto"
              >
                <Scissors className="h-4 w-4" />
                Lập bảng cắt 1D &amp; báo giá
              </Link>
              <Link
                href="/nhom-dinh-hinh"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#C8D7E8] bg-white px-5 text-sm font-semibold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#F4F7FB] sm:w-auto"
              >
                Xem catalog 87 mã
                <ArrowRight className="h-4 w-4 text-[#0A6ED1]" />
              </Link>
            </div>
          </div>

          {/* Right Column: Official Brand Visual + Anodized Cross-Section Showcase Card */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#D4E2F1] bg-white shadow-[0_22px_50px_-18px_rgba(0,47,108,0.18)]">
              {/* Top Official TTI Industrial Brand Visual */}
              <div className="relative overflow-hidden bg-[#002F6C]">
                <img
                  src="/images/brand/tti-brand-banner.jpg"
                  alt="TTI Industrial — Nhôm định hình công nghiệp & tự động hóa"
                  className="h-44 w-full object-cover object-center sm:h-64"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#002F6C]/65 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-medium text-white/95">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#002F6C]/80 px-2.5 py-1 backdrop-blur-xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#7CC0F8]" />
                    Tiêu chuẩn Anode mờ bạc 6063-T5
                  </span>
                  <span className="hidden rounded-md bg-[#002F6C]/80 px-2.5 py-1 font-mono text-[#C6E2FF] backdrop-blur-xs sm:inline-block">
                    L = 6.000mm
                  </span>
                </div>
              </div>

              {/* Sapphire Brand Strip */}
              <div className="grid grid-cols-3 divide-x divide-white/15 bg-gradient-to-r from-[#002F6C] via-[#004C97] to-[#0A6ED1] px-4 py-3 text-center text-white">
                <div>
                  <div className="font-mono text-xs font-bold tracking-tight sm:text-sm">
                    Hệ 15 – 80
                  </div>
                  <div className="text-[10px] text-blue-100">
                    87 quy cách sẵn kho
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold tracking-tight sm:text-sm">
                    Rãnh 6 / 8 / 10
                  </div>
                  <div className="text-[10px] text-blue-100">
                    Phụ kiện lắp ráp đủ bộ
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold tracking-tight sm:text-sm">
                    Cắt ±0.5mm
                  </div>
                  <div className="text-[10px] text-blue-100">
                    Báo giá &amp; xuất VAT
                  </div>
                </div>
              </div>

              {/* Quick Cross-Section Visual Selector */}
              <div className="bg-[#F8FAFD] p-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#647082]">
                    Mặt cắt tiêu chuẩn đặt cắt nhiều nhất
                  </span>
                  <Link
                    href="/nhom-dinh-hinh"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#004C97] hover:text-[#0A6ED1]"
                  >
                    Tất cả <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {HERO_SECTIONS.map((item) => (
                    <Link
                      key={item.sku}
                      href={item.href}
                      className="group flex flex-col items-center rounded-xl border border-[#DCE5F0] bg-white p-2.5 text-center transition-all hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-sm"
                    >
                      <div className="flex h-12 w-12 items-center justify-center">
                        <img
                          src={item.image}
                          alt={`Mặt cắt nhôm ${item.sku}`}
                          className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-1.5 font-mono text-xs font-bold text-[#002F6C] group-hover:text-[#004C97]">
                        {item.sku}
                      </div>
                      <div className="text-[10px] text-[#647082]">
                        {item.slot}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRECISION METRIC STRIP */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#E2E8F0] sm:grid-cols-4 sm:divide-y-0">
          {[
            {
              icon: Layers,
              num: "87",
              label: "Mã nhôm từ Hệ 15–80, Ống & Góc V",
            },
            {
              icon: Ruler,
              num: "6 / 8 / 10",
              label: "Kích thước rãnh T & phụ kiện đồng bộ",
            },
            {
              icon: Scissors,
              num: "±0.5 mm",
              label: "Dung sai cắt lẻ theo danh sách PO",
            },
            {
              icon: Clock,
              num: "15–30p",
              label: "Thời gian phản hồi báo giá VAT",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="flex items-start gap-3.5 px-5 py-5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F0FA] text-[#004C97]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="whitespace-nowrap font-mono text-lg font-bold tracking-tight text-[#002F6C] sm:text-2xl">
                    {stat.num}
                  </div>
                  <div className="mt-0.5 text-xs leading-snug text-[#647082]">
                    {stat.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SERIES DIRECTORY (Modern Industrial Card Grid) */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
              01 / Hệ tiết diện mặt cắt
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-[#002F6C] sm:text-[28px]">
              Chọn nhanh theo hệ nhôm định hình
            </h2>
          </div>
          <Link
            href="/nhom-dinh-hinh"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5F0] bg-[#F4F7FB] px-3.5 py-2 text-xs font-semibold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA]"
          >
            Mở toàn bộ danh mục 9 hệ (87 mã) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {SERIES_DIRECTORY.map((s) => (
            <Link
              key={s.index}
              href={s.href}
              className="group flex flex-col justify-between rounded-xl border border-[#DCE5F0] bg-white p-5 shadow-[0_1px_2px_rgba(0,47,108,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-[0_12px_28px_-12px_rgba(0,76,151,0.18)]"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="font-bold text-[#94A3B8]">{s.index}</span>
                  <span className="rounded-md bg-[#E6F0FA] px-2 py-0.5 font-semibold text-[#004C97]">
                    {s.slot}
                  </span>
                </div>

                <div className="my-4 flex h-24 items-center justify-center rounded-lg bg-[#F8FAFD] p-3">
                  <img
                    src={s.image}
                    alt={s.title}
                    className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>

                <h3 className="flex items-center justify-between gap-2 text-base font-bold text-[#002F6C] group-hover:text-[#004C97]">
                  <span>{s.title}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-colors group-hover:text-[#0A6ED1]" />
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#647082]">
                  {s.use}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EDF2F8] pt-3 font-mono text-[10px] font-semibold text-[#3F4756]">
                {s.skus.map((sku) => (
                  <span
                    key={sku}
                    className="rounded-md border border-[#DCE5F0] bg-[#F4F7FB] px-1.5 py-0.5"
                  >
                    {sku}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PROFILES (Catalog Grid) */}
      {featuredProfiles.length > 0 && (
        <section className="border-y border-[#E2E8F0] bg-[#F4F7FB] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
                  02 / Mã sẵn kho phổ biến
                </div>
                <h2 className="mt-1.5 text-2xl font-bold text-[#002F6C] sm:text-[28px]">
                  Thanh nhôm định hình tiêu chuẩn
                </h2>
              </div>
              <Link
                href="/nhom-dinh-hinh"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA]"
              >
                Lọc theo rãnh &amp; tải trọng <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. REAL WAREHOUSE & INTERACTIVE QUICK SPEC SHOWCASE */}
      <WarehouseShowcaseSection />

      {/* 6. SYNCHRONIZED ACCESSORIES */}
      {topAccessories.length > 0 && (
        <section className="border-t border-[#E2E8F0] bg-[#F4F7FB] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
                  04 / Phụ kiện đồng bộ
                </div>
                <h2 className="mt-1.5 text-2xl font-bold text-[#002F6C] sm:text-[28px]">
                  Con trượt, ke góc &amp; phụ kiện lắp ráp
                </h2>
              </div>
              <Link
                href="/phu-kien"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA]"
              >
                Xem toàn bộ 17 phụ kiện <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {topAccessories.map((acc) => (
                <AccessoryCard key={acc.id} accessory={acc} compact />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. 4-STEP ORDERING PROCESS */}
      <section className="border-t border-[#E2E8F0] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div>
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
              05 / Quy trình tiếp nhận B2B
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-[#002F6C] sm:text-[28px]">
              Từ bảng cắt kỹ thuật đến giao hàng tận nhà máy
            </h2>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#DCE5F0] border-t-2 border-t-[#0A6ED1] bg-white p-6 shadow-[0_1px_2px_rgba(0,47,108,0.04)]"
              >
                <span className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-[#E6F0FA] font-mono text-sm font-bold text-[#004C97]">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#002F6C]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#647082]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DIRECT B2B QUOTE SECTION */}
      <section className="border-t border-[#E2E8F0] bg-[#F4F7FB] py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#0A6ED1]">
              06 / Phòng kinh doanh B2B
            </div>
            <h2 className="mt-1.5 text-2xl font-bold text-[#002F6C] sm:text-[28px]">
              Gửi yêu cầu báo giá trực tiếp
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3F4756]">
              Trao đổi trực tiếp với phụ trách báo giá của{" "}
              <strong className="text-[#002F6C]">{COMPANY_INFO.name}</strong>{" "}
              hoặc mở{" "}
              <Link
                href="/bang-cat-bao-gia"
                className="font-semibold text-[#004C97] underline decoration-[#0A6ED1]/40 underline-offset-2 hover:text-[#0A6ED1]"
              >
                Công cụ bảng cắt 1D
              </Link>{" "}
              nếu cần tính phôi cho nhiều quy cách.
            </p>

            <div className="mt-6 space-y-3">
              {COMPANY_INFO.hotlines.map((h) => (
                <div
                  key={h.tel}
                  className="flex items-center justify-between rounded-xl border border-[#DCE5F0] bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(0,47,108,0.04)]"
                >
                  <div>
                    <div className="text-[11px] font-medium text-[#647082]">
                      Hotline / Zalo ({h.label})
                    </div>
                    <a
                      href={`tel:${h.tel}`}
                      className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-base font-bold text-[#002F6C] hover:text-[#004C97]"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#0A6ED1]" />
                      {h.phone}
                    </a>
                  </div>
                  <a
                    href={h.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-[#004C97] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#002F6C]"
                  >
                    Nhắn Zalo
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE5F0] bg-white p-6 shadow-[0_8px_24px_-12px_rgba(0,47,108,0.1)] lg:col-span-7">
            <QuickQuoteForm />
          </div>
        </div>
      </section>
    </div>
  );
}
