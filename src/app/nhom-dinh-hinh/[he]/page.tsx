import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Layers, Scissors, CheckCircle2, ArrowRight } from "lucide-react";
import { resolveSeriesFromSlug, SERIES_LIST, SERIES_MAP } from "@/lib/constants";
import { getSiteUrl, SERIES_SEO_GUIDES } from "@/lib/seo";
import { getProfilesFiltered } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { CatalogResultsView } from "@/components/catalog/CatalogResultsView";

export const dynamic = "force-dynamic";

interface SeriesPageProps {
  params: Promise<{ he: string }>;
  searchParams: Promise<{ slot?: string; grade?: string; q?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: SeriesPageProps): Promise<Metadata> {
  const { he } = await params;
  const sp = await searchParams;
  const code = resolveSeriesFromSlug(he);
  const info = code ? SERIES_MAP.get(code) : null;
  if (!info) {
    return { title: "Không tìm thấy hệ nhôm" };
  }
  const hasFilters = Boolean(sp.slot || sp.grade || sp.q);

  return {
    title: `${info.title} (${info.slotLabel}) | Hợp Kim 6063-T5`,
    description: `${info.summary} Hỗ trợ cắt lẻ ±0.5mm theo quy cách, cung cấp đầy đủ phụ kiện lắp ráp đồng bộ tại Biên Hòa, Đồng Nai — TTI Việt Nam.`,
    alternates: {
      canonical: `/nhom-dinh-hinh/${info.slug}`,
    },
    openGraph: {
      title: `${info.title} (${info.slotLabel}) — TTI Việt Nam`,
      description: `${info.summary} Sẵn kho 6m, cắt lẻ & xuất hóa đơn VAT nhanh.`,
      url: `/nhom-dinh-hinh/${info.slug}`,
    },
    ...(hasFilters
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
  };
}

export default async function AluminumSeriesPage({
  params,
  searchParams,
}: SeriesPageProps) {
  const { he } = await params;
  const sp = await searchParams;
  const seriesCode = resolveSeriesFromSlug(he);

  if (!seriesCode) {
    notFound();
  }

  const seriesInfo = SERIES_MAP.get(seriesCode)!;
  const seriesGuide = SERIES_SEO_GUIDES[seriesCode];
  const profiles = await getProfilesFiltered({
    series: seriesCode,
    slot: sp.slot ? Number(sp.slot) : undefined,
    grade: sp.grade,
    q: sp.q,
  });

  const siteUrl = getSiteUrl();
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${seriesInfo.title} (${seriesInfo.slotLabel})`,
    url: `${siteUrl}/nhom-dinh-hinh/${seriesInfo.slug}`,
    description: seriesInfo.summary,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: profiles.length,
      itemListElement: profiles.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
        url: `${siteUrl}/san-pham/${p.slug}`,
      })),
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
        name: seriesInfo.label,
        item: `${siteUrl}/nhom-dinh-hinh/${seriesInfo.slug}`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <section className="bg-industrial-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <Link href="/nhom-dinh-hinh" className="hover:text-white">
              Nhôm định hình
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              {seriesInfo.label}
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Layers className="h-3.5 w-3.5" />
                {seriesInfo.label} • {seriesInfo.slotLabel} • 6063-T5
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                {seriesInfo.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                {seriesInfo.summary}
              </p>
            </div>

            <Link
              href="/bang-cat-bao-gia"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A6ED1] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0369A1]"
            >
              <Scissors className="h-4 w-4" />
              Lập bảng cắt {seriesInfo.label}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-7">
        <div className="relative -mx-4 sm:mx-0">
          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto px-4 pr-10 pb-1 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0">
            <Link
              href="/nhom-dinh-hinh"
              className="shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 sm:py-1.5"
            >
              Tất cả hệ
            </Link>
            {SERIES_LIST.map((s) => (
              <Link
                key={s.code}
                href={`/nhom-dinh-hinh/${s.slug}`}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                  s.code === seriesCode
                    ? "border-[#004C97] bg-[#004C97] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {s.label}{" "}
                <span className="opacity-70">
                  ({s.slotLabel.replace("Rãnh ", "")})
                </span>
              </Link>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/80 to-transparent sm:hidden" />
        </div>

        <div className="mt-4">
          <Suspense fallback={<div className="h-24 rounded-xl bg-slate-100" />}>
            <CatalogFilters lockedSeries={seriesCode} />
          </Suspense>
        </div>

        <CatalogResultsView
          profiles={profiles}
          emptyHref={`/nhom-dinh-hinh/${seriesInfo.slug}`}
        />

        {/* Engineering Selection Guide & Quick Weight Comparison Table (SEO Content Depth) */}
        {seriesGuide && (
          <section className="mt-12 rounded-2xl border border-[#DCE5F0] bg-[#F8FAFD] p-5 sm:p-7">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                  TƯ VẤN KỸ THUẬT • {seriesInfo.label.toUpperCase()} ({seriesInfo.slotLabel})
                </div>
                <h2 className="text-xl font-extrabold text-[#002F6C]">
                  {seriesGuide.headline}
                </h2>
                <p className="text-sm leading-relaxed text-[#3F4756]">
                  {seriesGuide.intro}
                </p>

                <div className="grid gap-4 pt-1 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#DCE5F0] bg-white p-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#002F6C]">
                      Ứng dụng công nghiệp tiêu biểu
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#3F4756]">
                      {seriesGuide.applications.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0A6ED1]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#DCE5F0] bg-white p-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#002F6C]">
                      Kinh nghiệm chọn mã &amp; phụ kiện
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#3F4756]">
                      {seriesGuide.selectionTips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#004C97]" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {profiles.length > 0 && (
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-xl border border-[#DCE5F0] bg-white">
                    <div className="flex items-center justify-between border-b border-[#DCE5F0] bg-[#002F6C] px-4 py-2.5 text-white">
                      <span className="text-xs font-bold">
                        Bảng so sánh nhanh tỷ trọng {seriesInfo.label}
                      </span>
                      <span className="font-mono text-[10px] text-sky-200">
                        {profiles.length} mã • 6063-T5
                      </span>
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="sticky top-0 border-b border-slate-200 bg-[#F4F7FB] text-[10px] font-bold uppercase text-[#647082]">
                          <tr>
                            <th className="px-3 py-2">Mã SKU</th>
                            <th className="px-2 py-2">Kích thước</th>
                            <th className="px-3 py-2 text-right">kg/m</th>
                            <th className="px-3 py-2 text-right">Cây 6m</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {profiles.map((p) => (
                            <tr key={p.id} className="hover:bg-[#E6F0FA]/40">
                              <td className="px-3 py-2 font-mono font-bold text-[#004C97]">
                                <Link
                                  href={`/san-pham/${p.slug}`}
                                  className="hover:underline"
                                >
                                  {p.sku}
                                </Link>
                              </td>
                              <td className="px-2 py-2 font-mono text-[11px] text-slate-600">
                                {p.widthMm}×{p.heightMm}
                              </td>
                              <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 tabular-nums">
                                {formatNumber(p.weightPerMeterKg, 3)}
                              </td>
                              <td className="px-3 py-2 text-right font-mono text-[11px] text-slate-600 tabular-nums">
                                {formatNumber(
                                  p.weightPerMeterKg * p.standardLengthM,
                                  2
                                )}{" "}
                                kg
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 bg-[#F8FAFD] px-4 py-2.5 text-[11px]">
                      <Link
                        href={`/phu-kien?series=${seriesCode}`}
                        className="inline-flex items-center gap-1 font-bold text-[#004C97] hover:underline"
                      >
                        Phụ kiện đồng bộ {seriesInfo.label}{" "}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      <Link
                        href="/bang-cat-bao-gia"
                        className="font-semibold text-[#0A6ED1] hover:underline"
                      >
                        Lập bảng cắt →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
