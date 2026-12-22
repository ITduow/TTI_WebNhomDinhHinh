import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Layers, Scissors } from "lucide-react";
import { SERIES_LIST } from "@/lib/constants";
import { getSiteUrl } from "@/lib/seo";
import { getProfilesFiltered } from "@/lib/queries";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { CatalogResultsView } from "@/components/catalog/CatalogResultsView";

export const dynamic = "force-dynamic";

interface CatalogPageProps {
  searchParams: Promise<{
    series?: string;
    slot?: string;
    grade?: string;
    q?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.series || sp.slot || sp.grade || sp.q);

  return {
    title: "Catalog 87 Mã Nhôm Định Hình Công Nghiệp (Hệ 15 – Hệ 80)",
    description:
      "Tra cứu trọn bộ 87 mã Nhôm Định Hình 6063-T5 tại TTI Việt Nam: lọc nhanh theo hệ nhôm (15, 20, 30, 40, 45, 50, 60, 80, Ống D28, Góc V, Máng điện), rãnh 6/8/10mm và tải trọng.",
    alternates: {
      canonical: "/nhom-dinh-hinh",
    },
    openGraph: {
      title: "Catalog 87 Mã Nhôm Định Hình Công Nghiệp 6063-T5 | TTI Việt Nam",
      description:
        "Danh mục đầy đủ 87 quy cách nhôm định hình công nghiệp, sẵn kho 6m tại Biên Hòa, cắt lẻ ±0.5mm và báo giá VAT.",
      url: "/nhom-dinh-hinh",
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

export default async function AluminumCatalogPage({
  searchParams,
}: CatalogPageProps) {
  const sp = await searchParams;
  const profiles = await getProfilesFiltered({
    series: sp.series,
    slot: sp.slot ? Number(sp.slot) : undefined,
    grade: sp.grade,
    q: sp.q,
  });

  const siteUrl = getSiteUrl();
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Catalog Nhôm Định Hình Công Nghiệp TTI Việt Nam",
    url: `${siteUrl}/nhom-dinh-hinh`,
    description:
      "Danh mục 87 mã nhôm định hình công nghiệp hợp kim 6063-T5 (Hệ 15 đến Hệ 80, ống D28, góc V, máng điện) tại TTI Việt Nam.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: profiles.length,
      itemListElement: profiles.slice(0, 50).map((p, idx) => ({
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
        name: "Nhôm định hình công nghiệp",
        item: `${siteUrl}/nhom-dinh-hinh`,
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
      {/* Industrial Blueprint Header Banner */}
      <section className="bg-industrial-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              Nhôm định hình công nghiệp
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Layers className="h-3.5 w-3.5" />
                CATALOG KỸ THUẬT • HỢP KIM 6063-T5
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Nhôm Định Hình Công Nghiệp
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Tra cứu theo hệ tiết diện, kích thước rãnh T (6 / 8 / 10mm) và
                cấp tải trọng. Chuyển đổi linh hoạt giữa Thẻ sản phẩm và Bảng
                thông số kỹ thuật.
              </p>
            </div>

            <Link
              href="/bang-cat-bao-gia"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A6ED1] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0369A1]"
            >
              <Scissors className="h-4 w-4" />
              Nhập bảng cắt nhiều mã
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-7">
        {/* Quick Series Pills — Single-row Horizontal Scroll on Mobile + 1 Crisp Row on Desktop */}
        <div className="relative -mx-4 sm:mx-0">
          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto px-4 pr-10 pb-1 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0">
            <Link
              href="/nhom-dinh-hinh"
              className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors sm:py-1.5 ${
                !sp.series
                  ? "border-[#004C97] bg-[#004C97] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              Tất cả hệ
            </Link>
            {SERIES_LIST.map((s) => (
              <Link
                key={s.code}
                href={`/nhom-dinh-hinh/${s.slug}`}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                  sp.series === s.code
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

        {/* Synced Technical Filters */}
        <div className="mt-4">
          <Suspense fallback={<div className="h-24 rounded-xl bg-slate-100" />}>
            <CatalogFilters />
          </Suspense>
        </div>

        <CatalogResultsView profiles={profiles} />
      </div>
    </div>
  );
}
