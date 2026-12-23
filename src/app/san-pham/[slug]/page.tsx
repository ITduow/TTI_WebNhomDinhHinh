import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Download,
  Phone,
  CheckCircle2,
  Wrench,
  FileCode2,
  ArrowRight,
  HelpCircle,
  Layers,
  ChevronDown,
} from "lucide-react";
import { COMPANY_INFO, SERIES_MAP } from "@/lib/constants";
import {
  buildProductEngineeringNotes,
  buildProductFaqs,
  DEFAULT_OG_IMAGE,
  getSiteUrl,
  toAbsoluteUrl,
} from "@/lib/seo";
import { getProfileBySlug, getRelatedProfilesInSeries } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AccessoryCard } from "@/components/catalog/AccessoryCard";
import { ProfileCard } from "@/components/catalog/ProfileCard";
import {
  ProductImageShowcase,
  QuickCutCalculatorForm,
} from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    return { title: "Không tìm thấy sản phẩm" };
  }

  const siteUrl = getSiteUrl();
  const title =
    profile.metaTitle ||
    `${profile.name} | Hệ ${profile.series} Rãnh ${profile.slotWidthMm}mm | ${COMPANY_INFO.shortName}`;
  const description =
    profile.metaDescription ||
    `${profile.name} hợp kim ${profile.alloy}, bề mặt ${profile.surfaceFinish}, dày ${profile.wallThicknessMm}mm, trọng lượng ~${profile.weightPerMeterKg} kg/m. Cắt theo quy cách tại TTI Việt Nam.`;
  const ogImages = Array.from(
    new Set(
      [...(profile.images || []), profile.crossSectionImage, DEFAULT_OG_IMAGE]
        .filter((img): img is string => Boolean(img))
        .slice(0, 2)
    )
  ).map((img) => ({
    url: toAbsoluteUrl(img),
    alt: `${profile.name} — Bản vẽ & mặt cắt kỹ thuật ${COMPANY_INFO.shortName}`,
  }));

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/san-pham/${profile.slug}`,
    },
    openGraph: {
      type: "website",
      url: `${siteUrl}/san-pham/${profile.slug}`,
      title: profile.metaTitle || `${profile.name} - ${COMPANY_INFO.name}`,
      description,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImages.map((img) => img.url),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const seriesInfo = SERIES_MAP.get(profile.series);
  const compatibleAccessories = profile.accessories.map((pa) => pa.accessory);
  const relatedProfiles = await getRelatedProfilesInSeries(
    profile.series,
    profile.id,
    profile.weightPerMeterKg,
    6
  );

  const allImagesAbsolute = Array.from(
    new Set(
      [...(profile.images || []), profile.crossSectionImage]
        .filter((img): img is string => Boolean(img))
        .map((img) => toAbsoluteUrl(img))
    )
  );

  const faqs = buildProductFaqs(profile, compatibleAccessories);
  const engineeringNotes = buildProductEngineeringNotes(profile);

  // JSON-LD Product + BreadcrumbList + FAQPage for B2B Industrial SEO
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: profile.name,
    sku: profile.sku,
    mpn: `TTI-${profile.sku}`,
    category: seriesInfo ? seriesInfo.title : `Nhôm Định Hình Hệ ${profile.series}`,
    brand: {
      "@type": "Brand",
      name: COMPANY_INFO.name,
    },
    material: `Hợp kim nhôm ${profile.alloy} (${profile.surfaceFinish})`,
    description:
      profile.description ||
      `${profile.name} hệ ${profile.series}, rãnh ${profile.slotWidthMm}mm, trọng lượng ${profile.weightPerMeterKg} kg/m.`,
    image:
      allImagesAbsolute.length > 0
        ? allImagesAbsolute
        : [toAbsoluteUrl(DEFAULT_OG_IMAGE)],
    width: {
      "@type": "QuantitativeValue",
      value: profile.widthMm,
      unitCode: "MMT",
    },
    height: {
      "@type": "QuantitativeValue",
      value: profile.heightMm,
      unitCode: "MMT",
    },
    weight: {
      "@type": "QuantitativeValue",
      value: profile.weightPerMeterKg,
      unitText: "kg/m",
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Mác hợp kim nhôm",
        value: profile.alloy,
      },
      {
        "@type": "PropertyValue",
        name: "Xử lý bề mặt",
        value: profile.surfaceFinish,
      },
      {
        "@type": "PropertyValue",
        name: "Kích thước rãnh T",
        value:
          profile.slotWidthMm > 0
            ? `${profile.slotWidthMm} mm`
            : "Biên dạng chuyên dụng",
      },
      {
        "@type": "PropertyValue",
        name: "Độ dày vách tiêu chuẩn",
        value: `${profile.wallThicknessMm} mm`,
      },
      {
        "@type": "PropertyValue",
        name: "Chiều dài cây nguyên chuẩn",
        value: `${profile.standardLengthM} m (${profile.standardLengthM * 1000} mm)`,
      },
      {
        "@type": "PropertyValue",
        name: "Phân loại tải trọng",
        value: `Loại ${profile.loadGrade}`,
      },
    ],
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      priceCurrency: "VND",
      url: `${siteUrl}/san-pham/${profile.slug}`,
      seller: {
        "@type": "Organization",
        name: COMPANY_INFO.name,
      },
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Trang chủ",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Nhôm định hình",
        item: `${siteUrl}/nhom-dinh-hinh`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: seriesInfo ? seriesInfo.label : `Hệ ${profile.series}`,
        item: `${siteUrl}/nhom-dinh-hinh/he-${profile.series}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: profile.name,
        item: `${siteUrl}/san-pham/${profile.slug}`,
      },
    ],
  };

  const specs = [
    { label: "Mã sản phẩm (SKU)", value: profile.sku, mono: true },
    {
      label: "Hệ nhôm định hình",
      value: seriesInfo ? seriesInfo.label : `Hệ ${profile.series}`,
      mono: true,
    },
    { label: "Phân loại tải trọng", value: `Loại ${profile.loadGrade}` },
    {
      label: "Kích thước mặt cắt (W × H)",
      value: `${profile.widthMm} × ${profile.heightMm} mm`,
      mono: true,
    },
    {
      label: "Kích thước rãnh T",
      value: profile.slotWidthMm > 0 ? `${profile.slotWidthMm} mm` : "Biên dạng chuyên dụng",
      mono: profile.slotWidthMm > 0,
    },
    {
      label: "Độ dày vách tiêu chuẩn",
      value: `${formatNumber(profile.wallThicknessMm, 2)} mm`,
      mono: true,
    },
    {
      label: "Trọng lượng lý thuyết",
      value: `~${formatNumber(profile.weightPerMeterKg, 3)} kg/m`,
      mono: true,
    },
    {
      label: "Chiều dài cây nguyên chuẩn",
      value: `${profile.standardLengthM} mét (6.000 mm)`,
      mono: true,
    },
    { label: "Mác hợp kim nhôm", value: profile.alloy, mono: true },
    { label: "Xử lý bề mặt", value: profile.surfaceFinish },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#004C97]">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/nhom-dinh-hinh" className="hover:text-[#004C97]">
          Nhôm định hình
        </Link>
        <span>/</span>
        <Link
          href={`/nhom-dinh-hinh/he-${profile.series}`}
          className="hover:text-[#004C97]"
        >
          {seriesInfo ? seriesInfo.label : `Hệ ${profile.series}`}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-900">{profile.name}</span>
      </nav>

      {/* Main Engineering Product Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Real Photo + Cross-Section Technical Drawing */}
        <div className="lg:col-span-6">
          <ProductImageShowcase
            images={profile.images}
            crossSectionImage={profile.crossSectionImage}
            name={profile.name}
          />

          {/* CAD Download / Request Box */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-4">
            <div className="flex items-center gap-2.5">
              <FileCode2 className="h-5 w-5 shrink-0 text-[#004C97]" />
              <div>
                <div className="text-xs font-bold text-[#002F6C]">
                  Bản vẽ CAD 2D/3D (.DWG / .STEP)
                </div>
                <div className="text-[11px] text-slate-600">
                  Hỗ trợ kỹ sư thiết kế khung máy SolidWorks, AutoCAD, Inventor
                </div>
              </div>
            </div>
            {profile.cadFileUrl ? (
              <a
                href={profile.cadFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#004C97] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#002F6C]"
              >
                <Download className="h-3.5 w-3.5" />
                Tải file CAD
              </a>
            ) : (
              <a
                href={COMPANY_INFO.hotlines[0].zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#004C97] bg-white px-3.5 text-xs font-semibold text-[#004C97] transition-colors hover:bg-[#E6F0FA]"
              >
                Nhận file CAD qua Zalo
              </a>
            )}
          </div>
        </div>

        {/* Right: Technical Header + Cut Calculator + Quick Spec Table */}
        <div className="space-y-6 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="blue" className="font-mono">
                SKU: {profile.sku}
              </Badge>
              <Badge variant="outline" className="font-mono">
                Hệ {profile.series}
              </Badge>
              <Badge variant="outline" className="font-mono">
                Rãnh {profile.slotWidthMm}mm
              </Badge>
              <Badge variant="green">
                <CheckCircle2 className="mr-1 h-3 w-3" /> Sẵn kho cây 6m
              </Badge>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              {profile.name}
            </h1>

            {profile.description && (
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {profile.description}
              </p>
            )}
          </div>

          {/* Quick Cut Input Form -> Zustand Cutting List */}
          <QuickCutCalculatorForm profile={profile} />

          {/* Direct Sales Support Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] px-4 py-3 text-xs">
            <div className="text-slate-700">
              Cần tư vấn độ võng chịu tải hoặc cắt số lượng lớn?
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {COMPANY_INFO.hotlines.map((h) => (
                <a
                  key={h.tel}
                  href={`tel:${h.tel}`}
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#004C97] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-[#0A6ED1]" />
                  {h.phone} ({h.label})
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full Technical Specifications Table */}
      <section className="mt-10">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900">
            Bảng Thông Số Kỹ Thuật Chi Tiết — {profile.name}
          </h2>
        </div>

        <div className="mt-4 overflow-hidden rounded border border-slate-200">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-200">
              {specs.map((row, idx) => (
                <tr
                  key={row.label}
                  className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}
                >
                  <th className="w-2/5 px-4 py-3 font-semibold text-slate-700 sm:w-1/3">
                    {row.label}
                  </th>
                  <td
                    className={`px-4 py-3 text-slate-900 ${
                      row.mono ? "font-mono font-semibold tabular-nums" : ""
                    }`}
                  >
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Compatible Accessories (Auto-queried from DB via ProfileAccessory N-N) */}
      <section className="mt-12 border-t border-slate-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
              <Wrench className="h-3.5 w-3.5" />
              GỢI Ý ĐỒNG BỘ TỰ ĐỘNG CHO RÃNH {profile.slotWidthMm}MM
            </div>
            <h2 className="mt-1 text-xl font-bold text-[#002F6C]">
              Phụ Kiện Tương Thích Với {profile.name}
            </h2>
          </div>
          <Link
            href={`/phu-kien?series=${profile.series}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#004C97] hover:underline"
          >
            Xem thêm phụ kiện Hệ {profile.series}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {compatibleAccessories.length === 0 ? (
          <div className="mt-4 rounded border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
            Liên hệ trực tiếp TTI Việt Nam để nhận danh mục phụ kiện đồng bộ cho
            mã {profile.sku}.
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {compatibleAccessories.map((acc) => (
              <AccessoryCard key={acc.id} accessory={acc} compact />
            ))}
          </div>
        )}
      </section>

      {/* Engineering Application & Machining Notes (Deep SEO Content) */}
      <section className="mt-12 border-t border-slate-200 pt-10">
        <div className="rounded-2xl border border-[#DCE5F0] bg-[#F8FAFD] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                ỨNG DỤNG KỸ THUẬT &amp; GIA CÔNG TẠI XƯỞNG BIÊN HÒA
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-[#002F6C] sm:text-xl">
                Tư Vấn Chọn &amp; Gia Công {profile.name}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Link
                href="/bang-tra-trong-luong"
                className="rounded-lg border border-[#C8D7E8] bg-white px-3 py-1.5 font-bold text-[#004C97] hover:bg-[#EAF2FB]"
              >
                So sánh bảng trọng lượng 87 mã
              </Link>
              <Link
                href="/kien-thuc"
                className="rounded-lg border border-[#C8D7E8] bg-white px-3 py-1.5 font-bold text-[#002F6C] hover:bg-[#EAF2FB]"
              >
                Tài liệu kỹ thuật 6063-T5
              </Link>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[#3F4756]">
            {engineeringNotes.engineeringTip}
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#DCE5F0] bg-white p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
                Ứng dụng thực tế phù hợp nhất
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {engineeringNotes.recommendedUses.map((useItem) => (
                  <li key={useItem} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#004C97]" />
                    <span>{useItem}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-[#DCE5F0] bg-white p-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
                Hỗ trợ gia công CNC sẵn tại kho TTI
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {engineeringNotes.machiningOptions.map((opt) => (
                  <li key={opt} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Technical FAQ Accordion (Matched 1:1 with FAQPage JSON-LD) */}
      <section className="mt-12 border-t border-slate-200 pt-10">
        <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
          <HelpCircle className="h-3.5 w-3.5" />
          GIẢI ĐÁP KỸ THUẬT &amp; ĐẶT CẮT PO
        </div>
        <h2 className="mt-1 text-xl font-bold text-[#002F6C]">
          Câu Hỏi Thường Gặp Về {profile.name}
        </h2>

        <div className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-xl border border-[#DCE5F0] bg-white">
          {faqs.map((faq, idx) => (
            <details
              key={faq.question}
              open={idx === 0}
              className="group p-4 sm:p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[#002F6C] hover:text-[#0A6ED1]">
                <span>{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#004C97] transition-transform duration-200 group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3F4756]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Related Profiles in Same Series (Strong Internal Linking Graph) */}
      {relatedProfiles.length > 0 && (
        <section className="mt-12 border-t border-slate-200 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#004C97]">
                <Layers className="h-3.5 w-3.5" />
                SO SÁNH &amp; QUY CÁCH TƯƠNG ĐƯƠNG
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#002F6C]">
                Mã Nhôm Cùng {seriesInfo ? seriesInfo.label : `Hệ ${profile.series}`}{" "}
                Được Chọn Nhiều
              </h2>
            </div>
            <Link
              href={`/nhom-dinh-hinh/he-${profile.series}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#004C97] hover:underline"
            >
              Xem tất cả {seriesInfo ? seriesInfo.label : `Hệ ${profile.series}`}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProfiles.map((rel) => (
              <ProfileCard key={rel.id} profile={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
