import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Scissors,
  Layers,
  Truck,
  ShieldCheck,
  MapPin,
  Phone,
  Navigation,
  Ruler,
  PackageCheck,
  FileText,
  Star,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { FactoryGallery } from "@/components/company/FactoryGallery";
import { GoogleMapsEmbed } from "@/components/company/GoogleMapsEmbed";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nhomdinhhinh.ttivietnam.vn";

export const metadata: Metadata = {
  title:
    "Giới Thiệu Công Ty & Năng Lực Kho Xưởng Nhôm Định Hình Tại Biên Hòa, Đồng Nai",
  description:
    "Tìm hiểu năng lực kho hàng, máy cắt và quy trình đóng gói PO thực tế của CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM (MST: 3603753506) — chuyên cung ứng Nhôm Định Hình 6063-T5 và phụ kiện lắp ráp tại Biên Hòa, Đồng Nai.",
  alternates: {
    canonical: `${siteUrl}/gioi-thieu`,
  },
};

export default function AboutCompanyPage() {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: COMPANY_INFO.name,
    url: siteUrl,
    taxID: COMPANY_INFO.taxCode,
    telephone: `+84${COMPANY_INFO.hotlines[0].tel.slice(1)}`,
    email: COMPANY_INFO.quoteEmail,
    hasMap: COMPANY_INFO.googleMapsUrl,
    image: `${siteUrl}/images/factory/tti-warehouse-wide.jpg`,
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
      latitude: COMPANY_INFO.geo.lat,
      longitude: COMPANY_INFO.geo.lng,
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
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessJsonLd),
        }}
      />

      {/* 1. Industrial Hero Banner with Real TTI Warehouse Photo */}
      <section className="relative overflow-hidden border-b border-slate-800 bg-[#002F6C] text-white">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/factory/tti-warehouse-wide.jpg"
            alt="Kho xưởng CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM"
            className="h-full w-full object-cover opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#002F6C] via-[#002F6C]/90 to-[#004C97]/60" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-12 lg:py-16">
          <nav className="mb-4 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              Giới thiệu TTI Việt Nam
            </span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#004C97]/40 px-3.5 py-1 text-xs font-semibold text-sky-200">
                <Building2 className="h-3.5 w-3.5 text-sky-300" />
                HỒ SƠ NĂNG LỰC DOANH NGHIỆP • MST: {COMPANY_INFO.taxCode}
              </div>

              <h1 className="mt-4 text-balance text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-[34px]">
                {COMPANY_INFO.name}
              </h1>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-200">
                Chuyên cung ứng{" "}
                <strong className="text-white">
                  Nhôm Định Hình Công Nghiệp 6063-T5
                </strong>
                , phụ kiện lắp ráp đồng bộ và dịch vụ{" "}
                <strong className="text-sky-300">
                  cắt lẻ chính xác theo quy cách bản vẽ
                </strong>{" "}
                tại TP. Biên Hòa, Đồng Nai — phục vụ trực tiếp xưởng cơ khí, dây
                chuyền tự động hóa và nhà máy trong các KCN phía Nam.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/bang-cat-bao-gia"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#0A6ED1] to-[#0EA5E9] px-5 text-sm font-bold text-white shadow-md hover:from-[#0369A1] hover:to-[#0A6ED1]"
                >
                  <Scissors className="h-4 w-4" />
                  Lập Bảng Cắt Báo Giá
                </Link>
                <a
                  href={COMPANY_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-bold text-white hover:bg-white/20"
                >
                  <Navigation className="h-4 w-4 text-sky-300" />
                  Chỉ Đường Kho Xưởng (Google Maps)
                </a>
              </div>
            </div>

            {/* Verified Trust Card */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-sky-400/25 bg-white/10 p-5 backdrop-blur-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#002F6C]/70 p-3.5">
                    <div className="font-mono text-2xl font-extrabold text-sky-300">
                      Hệ 15–80
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Sẵn kho cây nguyên 6m hợp kim 6063-T5
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#002F6C]/70 p-3.5">
                    <div className="font-mono text-2xl font-extrabold text-white">
                      ±0.5 mm
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Cắt lẻ theo PO, đóng gói ghi mã từng bó
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#002F6C]/70 p-3.5">
                    <div className="inline-flex items-center gap-1 font-mono text-2xl font-extrabold text-amber-300">
                      5.0 <Star className="h-5 w-5 fill-amber-300 text-amber-300" />
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Đánh giá xác thực trên Google Maps
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#002F6C]/70 p-3.5">
                    <div className="font-mono text-2xl font-extrabold text-sky-300">
                      100% VAT
                    </div>
                    <div className="mt-1 text-xs text-slate-300">
                      Hóa đơn điện tử &amp; chứng từ B2B đầy đủ
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Authentic SEO Editorial Company Story */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <article className="space-y-5 lg:col-span-7">
            <div>
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
                VỀ CHÚNG TÔI • ĐỊNH VỊ KỸ THUẬT B2B
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Đối Tác Cung Ứng Nhôm Định Hình Công Nghiệp &amp; Gia Công Cắt
                Chính Xác Tại Đồng Nai
              </h2>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-slate-700">
              <p>
                Mỗi công trình cơ khí, bàn thao tác hay dây chuyền tự động hóa
                đều có yêu cầu khắt khe về kích thước mặt cắt, độ cứng vững và
                tính đồng bộ phụ kiện. Xuất phát từ nhu cầu thực tế của kỹ sư
                thiết kế và bộ phận thu mua doanh nghiệp,{" "}
                <strong className="text-slate-900">{COMPANY_INFO.name}</strong>{" "}
                xây dựng kênh cung ứng chuyên biệt cho mảng{" "}
                <strong>Nhôm Định Hình Công Nghiệp 6063-T5</strong> tại TP.
                Biên Hòa, Đồng Nai.
              </p>
              <p>
                Tại kho xưởng TTI, chúng tôi dự trữ sẵn đa dạng quy cách từ dòng
                tiết diện nhẹ đến chịu tải nặng:{" "}
                <strong className="font-mono text-[#004C97]">
                  10x30, 15x30, 20x20, 20x40, 30x30A/AB/B/H1.8, 30x60B, 40x40B,
                  40x40H, 40x80H, 45x45, 50x50, 60x60 và 80x80H2.5/H4.0
                </strong>
                . Đi kèm là đầy đủ hệ phụ kiện lắp ráp chuẩn rãnh 6mm, 8mm và
                10mm như con trượt bi (<code>NV-30-M5</code>, M6/M8), ke góc
                nhôm đúc, nẹp che rãnh, bản lề cửa, nắp bịt đầu và chân tăng
                chỉnh chịu lực.
              </p>
              <p>
                Điểm khác biệt giúp khách hàng nhà máy và xưởng gia công tin
                chọn TTI là{" "}
                <strong className="text-slate-900">
                  dịch vụ cắt lẻ nhôm định hình theo đúng danh sách PO
                </strong>
                . Từng đoạn nhôm sau khi cắt được kiểm tra dung sai trực tiếp
                tại máy, quấn màng PE bảo vệ lớp anode mờ bạc và ghi chú rõ mã
                PO, mã nhôm, chiều dài &amp; số lượng ngay trên từng kiện — giúp
                đội ngũ kỹ thuật tại nhà máy đưa vào lắp ráp ngay mà không mất
                thời gian phân loại hay nhầm lẫn.
              </p>
            </div>

            {/* Key Industrial Zones Served */}
            <div className="rounded-xl border border-[#BFDBFE] bg-[#E6F0FA]/60 p-4">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[#004C97]">
                Khu vực giao hàng nhanh bằng xe tải &amp; chành xe
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                Giao trực tiếp trong ngày tới các khu công nghiệp trọng điểm:{" "}
                <strong>
                  KCN Amata, KCN Biên Hòa 1 &amp; 2, KCN Hố Nai, KCN Sông Mây,
                  KCN Long Thành, KCN Nhơn Trạch (Đồng Nai)
                </strong>
                ; KCN VSIP, Sóng Thần, Mỹ Phước (Bình Dương); Khu Công Nghệ Cao
                TP.HCM và gửi chành xe đi toàn quốc.
              </p>
            </div>
          </article>

          {/* Right Highlight Real Factory Photo Stack */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:col-span-2">
              <img
                src="/images/factory/tti-pallet-bundles.jpg"
                alt="Bó nhôm định hình 60x60 & 40x40B cắt theo PO và đóng gói màng PE tại TTI Việt Nam"
                className="h-60 w-full object-cover"
              />
              <div className="p-3.5 text-xs">
                <div className="font-extrabold text-slate-900">
                  Cắt chuẩn PO &amp; Đánh mã quy cách từng bó nhôm
                </div>
                <p className="mt-0.5 text-slate-600">
                  Quấn màng PE kỹ lưỡng bảo vệ bề mặt Anode mờ bạc trước khi
                  xuất kho giao nhà máy.
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src="/images/factory/tti-assembled-frame.jpg"
                alt="Khung máy nhôm định hình lắp ráp thực tế tại xưởng TTI"
                className="h-40 w-full object-cover"
              />
              <div className="p-3 text-[11px] font-bold text-slate-800">
                Lắp ráp khung máy tải nặng thực tế
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src="/images/factory/tti-qc-measure.jpg"
                alt="Kiểm tra kích thước cắt nhôm tại xưởng TTI"
                className="h-40 w-full object-cover"
              />
              <div className="p-3 text-[11px] font-bold text-slate-800">
                Kiểm tra dung sai trực tiếp tại máy cắt
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Three Workshop Strength Pillars */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-2xl">
            <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
              NĂNG LỰC VẬN HÀNH THỰC TẾ
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
              Từ Kho Cây Nguyên 6m Đến Thành Phẩm Sẵn Sàng Lắp Ráp
            </h2>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Layers,
                img: "/images/factory/tti-racks-stock.jpg",
                title: "1. Kho Sẵn Cây Nguyên 6m Đa Hệ",
                desc: "Hệ thống giá kệ lưu kho phân khu rõ ràng từng mã (20x20, 30x30B, 40x40B, 40x80B, 60x60, 80x80H2.5) đảm bảo tiến độ cấp hàng gấp.",
              },
              {
                icon: Ruler,
                img: "/images/factory/tti-bandsaw-cutting.jpg",
                title: "2. Gia Công Cắt & Kiểm Soát QC",
                desc: "Trang bị máy cắt nhôm, máy cưa vòng, máy cưa bàn trượt cắt tấm mica/nhựa kỹ thuật đi kèm, kiểm tra kích thước chặt chẽ từng loạt.",
              },
              {
                icon: PackageCheck,
                img: "/images/factory/tti-pallet-packed-cuts.jpg",
                title: "3. Đóng Gói Chống Xước & Phụ Kiện Đồng Bộ",
                desc: "Bọc màng PE toàn bộ bó cắt, kèm túi phụ kiện con trượt, ke góc, nắp bịt kiểm đếm đủ số lượng trước khi giao xe.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] shadow-2xs"
                >
                  <img
                    src={item.img}
                    alt={item.title}
                    className="h-48 w-full object-cover"
                  />
                  <div className="p-5">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F0FA] text-[#004C97]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-base font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive 14-Photo Real Factory Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-6">
          <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
            HÌNH ẢNH THỰC TẾ TẠI KHO XƯỞNG BIÊN HÒA
          </div>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Thư Viện Ảnh Kho Xưởng, Máy Cắt &amp; Đơn Hàng TTI
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Bấm vào từng ảnh để phóng to xem chi tiết chất lượng nhôm 6063-T5,
            cách đóng gói và quy trình gia công thực tế tại TTI Việt Nam.
          </p>
        </div>

        <FactoryGallery />
      </section>

      {/* 5. Four B2B Commitments */}
      <section className="bg-industrial-blueprint py-12 text-white">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: ShieldCheck,
                title: "Đúng hợp kim 6063-T5",
                desc: "Cam kết đúng độ dày vách, đúng trọng lượng lý thuyết và bề mặt anode mờ bạc đồng đều.",
              },
              {
                icon: FileText,
                title: "Chứng từ & Hóa đơn VAT",
                desc: "Hợp đồng, báo giá dấu đỏ và hóa đơn điện tử đầy đủ cho doanh nghiệp FDI & xưởng sản xuất.",
              },
              {
                icon: Truck,
                title: "Giao hàng nhanh KCN",
                desc: "Chủ động giao tận nơi tại Đồng Nai, Bình Dương, TP.HCM và hỗ trợ gửi chành xe toàn quốc.",
              },
              {
                icon: CheckCircle2,
                title: "Tư vấn kỹ thuật tận tâm",
                desc: "Hỗ trợ tối ưu sơ đồ cắt phôi 6m và chọn phụ kiện khớp rãnh 6/8/10mm hoàn toàn miễn phí.",
              },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <Icon className="h-5 w-5 text-sky-400" />
                  <h3 className="mt-3 text-sm font-extrabold text-white">
                    {c.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {c.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Interactive Google Maps & Direct Visit Info */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <GoogleMapsEmbed heightClass="h-[420px]" />
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                ĐỊA CHỈ GIAO NHẬN &amp; THAM QUAN KHO
              </div>
              <h3 className="mt-1 text-base font-extrabold text-slate-900">
                {COMPANY_INFO.name}
              </h3>
              <div className="mt-3 space-y-2.5 text-xs text-slate-700">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#004C97]" />
                  <span>{COMPANY_INFO.address}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  MST: {COMPANY_INFO.taxCode} • Plus Code:{" "}
                  {COMPANY_INFO.plusCode}
                </div>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {COMPANY_INFO.hotlines.map((h) => (
                  <div
                    key={h.tel}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-[11px] text-slate-500">
                        {h.label}
                      </div>
                      <a
                        href={`tel:${h.tel}`}
                        className="inline-flex items-center gap-1 font-mono text-sm font-extrabold text-[#004C97]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#0A6ED1]" />
                        {h.phone}
                      </a>
                    </div>
                    <a
                      href={h.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#004C97] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003C78]"
                    >
                      Zalo
                    </a>
                  </div>
                ))}
              </div>

              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#004C97] to-[#0A6ED1] px-4 text-xs font-bold text-white shadow-xs hover:from-[#003F7F] hover:to-[#0369A1]"
              >
                <Navigation className="h-4 w-4" />
                Mở Google Maps Chỉ Đường Ngay
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
