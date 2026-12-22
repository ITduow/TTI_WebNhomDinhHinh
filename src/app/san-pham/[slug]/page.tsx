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
} from "lucide-react";
import { COMPANY_INFO, SERIES_MAP } from "@/lib/constants";
import { getProfileBySlug } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AccessoryCard } from "@/components/catalog/AccessoryCard";
import {
  ProductImageShowcase,
  QuickCutCalculatorForm,
} from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nhomdinhhinh.ttivietnam.vn";

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    return { title: "Không tìm thấy sản phẩm" };
  }

  return {
    title:
      profile.metaTitle ||
      `${profile.name} | Hệ ${profile.series} Rãnh ${profile.slotWidthMm}mm | ${COMPANY_INFO.shortName}`,
    description:
      profile.metaDescription ||
      `${profile.name} hợp kim ${profile.alloy}, bề mặt ${profile.surfaceFinish}, dày ${profile.wallThicknessMm}mm, trọng lượng ~${profile.weightPerMeterKg} kg/m. Cắt theo quy cách tại TTI Việt Nam.`,
    alternates: {
      canonical: `${siteUrl}/san-pham/${profile.slug}`,
    },
    openGraph: {
      title: profile.metaTitle || `${profile.name} - ${COMPANY_INFO.name}`,
      description:
        profile.metaDescription ||
        `${profile.name} rãnh ${profile.slotWidthMm}mm, ~${profile.weightPerMeterKg} kg/m, hợp kim ${profile.alloy}.`,
      images: profile.images?.[0] ? [{ url: profile.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);

  if (!profile) {
    notFound();
  }

  const seriesInfo = SERIES_MAP.get(profile.series);
  const compatibleAccessories = profile.accessories.map((pa) => pa.accessory);

  // JSON-LD Product + BreadcrumbList for B2B Industrial SEO
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: profile.name,
    sku: profile.sku,
    mpn: `TTI-${profile.sku}`,
    brand: {
      "@type": "Brand",
      name: COMPANY_INFO.name,
    },
    material: `Hợp kim nhôm ${profile.alloy}`,
    description:
      profile.description ||
      `${profile.name} hệ ${profile.series}, rãnh ${profile.slotWidthMm}mm, trọng lượng ${profile.weightPerMeterKg} kg/m.`,
    image: profile.images.map((img) =>
      img.startsWith("http") ? img : `${siteUrl}${img}`
    ),
    weight: {
      "@type": "QuantitativeValue",
      value: profile.weightPerMeterKg,
      unitText: "kg/m",
    },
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

      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-[#0F4C81]">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/nhom-dinh-hinh" className="hover:text-[#0F4C81]">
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
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2.5">
              <FileCode2 className="h-5 w-5 text-[#0F4C81]" />
              <div>
                <div className="text-xs font-bold text-slate-900">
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
                className="inline-flex h-9 items-center gap-1.5 rounded bg-[#0F4C81] px-3.5 text-xs font-semibold text-white hover:bg-[#0A355C]"
              >
                <Download className="h-3.5 w-3.5" />
                Tải file CAD
              </a>
            ) : (
              <a
                href={COMPANY_INFO.hotlines[0].zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded border border-[#0F4C81] bg-white px-3.5 text-xs font-semibold text-[#0F4C81] hover:bg-[#EBF3FA]"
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
          <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
            <div className="text-slate-700">
              Cần tư vấn độ võng chịu tải hoặc cắt số lượng lớn?
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {COMPANY_INFO.hotlines.map((h) => (
                <a
                  key={h.tel}
                  href={`tel:${h.tel}`}
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#0F4C81] hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-[#EA580C]" />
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
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#0F4C81]">
              <Wrench className="h-3.5 w-3.5" />
              GỢI Ý ĐỒNG BỘ TỰ ĐỘNG CHO RÃNH {profile.slotWidthMm}MM
            </div>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Phụ Kiện Tương Thích Với {profile.name}
            </h2>
          </div>
          <Link
            href={`/phu-kien?series=${profile.series}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C81] hover:underline"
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
    </div>
  );
}
