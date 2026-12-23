import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Layers, Wrench } from "lucide-react";
import {
  ACCESSORY_CATEGORY_MAP,
  COMPANY_INFO,
  SERIES_MAP,
} from "@/lib/constants";
import { getAccessoryBySlug } from "@/lib/queries";
import { getSiteUrl, toAbsoluteUrl } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { AccessoryQuoteBox } from "@/components/catalog/AccessoryQuoteBox";
import { AccessoryCard } from "@/components/catalog/AccessoryCard";
import { ProfileCard } from "@/components/catalog/ProfileCard";

export const dynamic = "force-dynamic";

interface AccessoryDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: AccessoryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getAccessoryBySlug(slug);
  if (!result) {
    return { title: "Không tìm thấy phụ kiện nhôm định hình" };
  }

  const { accessory } = result;
  const catLabel =
    ACCESSORY_CATEGORY_MAP.get(accessory.category) || accessory.category;
  const slotText = accessory.compatibleSlotWidthMm
    ? ` Rãnh ${accessory.compatibleSlotWidthMm}mm`
    : "";
  const seriesText = accessory.compatibleSeries
    .map((s) => `Hệ ${s}`)
    .join(", ");

  const title = `${accessory.name} (${accessory.sku})${slotText} — Phụ Kiện Nhôm Định Hình`;
  const description =
    accessory.description ||
    `${accessory.name} mã ${accessory.sku} (${catLabel}), vật liệu ${accessory.material}, tương thích ${seriesText}${slotText}. Sẵn kho TTI Việt Nam tại Biên Hòa, giao nhanh toàn quốc, xuất hóa đơn VAT.`;
  const imageUrl = toAbsoluteUrl(
    accessory.image || "/images/accessories/ke-goc.svg"
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/phu-kien/${accessory.slug}`,
    },
    openGraph: {
      title: `${title} | ${COMPANY_INFO.shortName}`,
      description,
      url: `/phu-kien/${accessory.slug}`,
      images: [{ url: imageUrl, alt: accessory.name }],
    },
  };
}

export default async function AccessoryDetailPage({
  params,
}: AccessoryDetailPageProps) {
  const { slug } = await params;
  const result = await getAccessoryBySlug(slug);
  if (!result) notFound();

  const { accessory, compatibleProfiles, relatedAccessories } = result;
  const siteUrl = getSiteUrl();
  const catLabel =
    ACCESSORY_CATEGORY_MAP.get(accessory.category) || accessory.category;
  const seriesLabels = accessory.compatibleSeries.map(
    (s) => SERIES_MAP.get(s)?.label || `Hệ ${s}`
  );
  const imageUrl = toAbsoluteUrl(
    accessory.image || "/images/accessories/ke-goc.svg"
  );

  const faqs = [
    {
      question: `${accessory.name} (${accessory.sku}) lắp được cho những hệ nhôm định hình nào?`,
      answer: `${accessory.name} tương thích đồng bộ với ${seriesLabels.join(
        ", "
      )}${
        accessory.compatibleSlotWidthMm
          ? ` (chuẩn rãnh T ${accessory.compatibleSlotWidthMm}mm)`
          : ""
      }. Vật liệu chế tạo: ${accessory.material}.`,
    },
    {
      question: `TTI Việt Nam có bán lẻ ${accessory.name} kèm thanh nhôm cắt theo yêu cầu không?`,
      answer: `Có. Kho TTI tại Biên Hòa luôn sẵn hàng ${accessory.name} theo đơn vị ${accessory.unit.toLowerCase()} để khách đặt kèm bảng cắt nhôm định hình 6063-T5, giao cùng 1 chuyến xe tới KCN Đồng Nai, Bình Dương, TP.HCM và gửi chành xe toàn quốc kèm hóa đơn VAT.`,
    },
  ];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: accessory.name,
    sku: accessory.sku,
    mpn: accessory.sku,
    category: `Phụ kiện nhôm định hình > ${catLabel}`,
    material: accessory.material,
    image: [imageUrl],
    description:
      accessory.description ||
      `${accessory.name} (${accessory.sku}) vật liệu ${accessory.material}, tương thích ${seriesLabels.join(", ")}.`,
    brand: {
      "@type": "Brand",
      name: COMPANY_INFO.shortName,
    },
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/phu-kien/${accessory.slug}`,
      priceCurrency: "VND",
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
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
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Phụ kiện lắp ráp",
        item: `${siteUrl}/phu-kien`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: accessory.name,
        item: `${siteUrl}/phu-kien/${accessory.slug}`,
      },
    ],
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

  return (
    <div className="bg-white">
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

      {/* Breadcrumb Bar */}
      <div className="border-b border-[#DCE5F0] bg-[#F8FAFD]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-600">
          <nav className="flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-[#004C97]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/phu-kien" className="hover:text-[#004C97]">
              Phụ kiện lắp ráp
            </Link>
            <span>/</span>
            <Link
              href={`/phu-kien?category=${accessory.category}`}
              className="hover:text-[#004C97]"
            >
              {catLabel}
            </Link>
            <span>/</span>
            <span className="font-bold text-[#002F6C]">{accessory.sku}</span>
          </nav>
          <Link
            href="/phu-kien"
            className="inline-flex items-center gap-1 font-semibold text-[#004C97] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại danh mục phụ kiện
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Visual */}
          <div className="lg:col-span-5">
            <div className="relative flex aspect-[4/3] items-center justify-center rounded-2xl border border-[#DCE5F0] bg-[#F8FAFD] p-8">
              <img
                src={accessory.image || "/images/accessories/ke-goc.svg"}
                alt={accessory.name}
                className="h-full max-h-72 w-full object-contain"
              />
              <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                <Badge variant="blue" className="font-mono text-xs">
                  {accessory.sku}
                </Badge>
                {accessory.compatibleSlotWidthMm && (
                  <Badge variant="outline" className="font-mono text-xs">
                    Rãnh {accessory.compatibleSlotWidthMm}mm
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Right Specs & Quote Box */}
          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                <Wrench className="h-3.5 w-3.5" />
                {catLabel}
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-[#002F6C] sm:text-3xl">
                {accessory.name}
              </h1>
              {accessory.description && (
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {accessory.description}
                </p>
              )}
            </div>

            {/* Technical Spec Table */}
            <div className="overflow-hidden rounded-xl border border-[#DCE5F0]">
              <table className="w-full text-left text-xs sm:text-sm">
                <tbody className="divide-y divide-[#EDF2F8]">
                  <tr>
                    <th className="w-44 bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Mã phụ kiện (SKU)
                    </th>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#004C97]">
                      {accessory.sku}
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Nhóm phụ kiện
                    </th>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {catLabel}
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Vật liệu &amp; Xử lý
                    </th>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {accessory.material}
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Cỡ rãnh tương thích
                    </th>
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-900">
                      {accessory.compatibleSlotWidthMm
                        ? `Rãnh T ${accessory.compatibleSlotWidthMm}mm`
                        : "Đa hệ (theo bu-lông / đầu thanh)"}
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Hệ nhôm tương thích
                    </th>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {accessory.compatibleSeries.map((s) => {
                          const seriesInfo = SERIES_MAP.get(s);
                          return (
                            <Link
                              key={s}
                              href={
                                seriesInfo
                                  ? `/nhom-dinh-hinh/${seriesInfo.slug}`
                                  : "/nhom-dinh-hinh"
                              }
                              className="rounded-md border border-[#C8D7E8] bg-[#F4F8FC] px-2 py-0.5 font-mono text-xs font-bold text-[#004C97] hover:bg-[#004C97] hover:text-white transition-colors"
                            >
                              Hệ {s}
                            </Link>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th className="bg-[#F8FAFD] px-4 py-2.5 font-semibold text-slate-600">
                      Đơn vị / Tình trạng
                    </th>
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-slate-900">
                        {accessory.unit}
                      </span>{" "}
                      •{" "}
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Sẵn kho Biên Hòa
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <AccessoryQuoteBox
              sku={accessory.sku}
              name={accessory.name}
              unit={accessory.unit}
            />
          </div>
        </div>

        {/* Compatible Aluminum Profiles (Strong 2-way Internal SEO Links) */}
        {compatibleProfiles.length > 0 && (
          <section className="mt-12 border-t border-[#DCE5F0] pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                  <Layers className="h-3.5 w-3.5" />
                  TƯƠNG THÍCH ĐỒNG BỘ ({compatibleProfiles.length} MÃ)
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-[#002F6C]">
                  Thanh Nhôm Định Hình Lắp Vừa Với {accessory.name}
                </h2>
              </div>
              <Link
                href="/nhom-dinh-hinh"
                className="text-xs font-bold text-[#004C97] hover:underline"
              >
                Xem đủ 87 mã nhôm →
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {compatibleProfiles.slice(0, 8).map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </section>
        )}

        {/* FAQ Accordion */}
        <section className="mt-12 border-t border-[#DCE5F0] pt-8">
          <h2 className="text-lg font-extrabold text-[#002F6C]">
            Câu hỏi thường gặp về {accessory.name}
          </h2>
          <div className="mt-4 space-y-2.5">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] px-4 py-3"
              >
                <summary className="cursor-pointer text-sm font-bold text-[#002F6C]">
                  {faq.question}
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Related Accessories */}
        {relatedAccessories.length > 0 && (
          <section className="mt-12 border-t border-[#DCE5F0] pt-8">
            <h2 className="text-lg font-extrabold text-[#002F6C]">
              Phụ kiện cùng nhóm ({catLabel})
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedAccessories.map((acc) => (
                <AccessoryCard key={acc.id} accessory={acc} compact />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
