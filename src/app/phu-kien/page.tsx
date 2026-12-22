import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Wrench, Scissors } from "lucide-react";
import { ACCESSORY_CATEGORIES } from "@/lib/constants";
import { getSiteUrl } from "@/lib/seo";
import { getAccessoriesFiltered } from "@/lib/queries";
import { AccessoryFilters } from "@/components/catalog/AccessoryFilters";
import { AccessoryCard } from "@/components/catalog/AccessoryCard";

export const dynamic = "force-dynamic";

interface AccessoriesPageProps {
  searchParams: Promise<{
    category?: string;
    series?: string;
    q?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: AccessoriesPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilters = Boolean(sp.category || sp.series || sp.q);

  return {
    title: "Phụ Kiện Nhôm Định Hình Đồng Bộ (Con Trượt, Ke Góc, Nẹp Rãnh)",
    description:
      "Cung cấp đầy đủ phụ kiện lắp ráp nhôm định hình rãnh 6/8/10mm: con trượt bi, ke góc nhôm đúc 2020/3030/4040/4545, nẹp rãnh, bản lề nhôm, nắp bịt đầu và chân tăng chỉnh.",
    alternates: {
      canonical: "/phu-kien",
    },
    openGraph: {
      title: "Phụ Kiện Lắp Ráp Nhôm Định Hình Rãnh 6/8/10mm | TTI Việt Nam",
      description:
        "Đầy đủ 17 mã phụ kiện đồng bộ cho Hệ 15–80: con trượt bi, ke góc nhôm đúc, nẹp rãnh, bản lề, nắp bịt đầu và chân tăng chỉnh chịu lực.",
      url: "/phu-kien",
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

export default async function AccessoriesPage({
  searchParams,
}: AccessoriesPageProps) {
  const sp = await searchParams;
  const accessories = await getAccessoriesFiltered({
    category: sp.category,
    series: sp.series,
    q: sp.q,
  });

  const siteUrl = getSiteUrl();
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Phụ Kiện Lắp Ráp Nhôm Định Hình TTI Việt Nam",
    url: `${siteUrl}/phu-kien`,
    description:
      "Danh mục phụ kiện lắp ráp nhôm định hình đồng bộ rãnh 6/8/10mm tại TTI Việt Nam.",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: accessories.length,
      itemListElement: accessories.map((acc, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${acc.name} (${acc.sku})`,
        url: `${siteUrl}/phu-kien?category=${acc.category}`,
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
        name: "Phụ kiện lắp ráp nhôm định hình",
        item: `${siteUrl}/phu-kien`,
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
            <span className="font-semibold text-sky-300">
              Phụ kiện lắp ráp nhôm định hình
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Wrench className="h-3.5 w-3.5" />
                PHỤ KIỆN ĐỒNG BỘ RÃNH 6 / 8 / 10MM
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Phụ Kiện Lắp Ráp Nhôm Định Hình
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Con trượt bi, ke góc nhôm đúc, nẹp che rãnh, bản lề, nắp bịt đầu
                và chân tăng chỉnh tương thích chuẩn từng hệ nhôm TTI.
              </p>
            </div>

            <Link
              href="/bang-cat-bao-gia"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A6ED1] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0369A1]"
            >
              <Scissors className="h-4 w-4" />
              Mở danh sách báo giá
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-7">
        <div className="relative -mx-4 sm:mx-0">
          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto px-4 pr-10 pb-1 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pr-0 sm:pb-0">
            <Link
              href="/phu-kien"
              className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-bold transition-colors sm:py-1.5 ${
                !sp.category
                  ? "border-[#004C97] bg-[#004C97] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Tất cả nhóm ({accessories.length})
            </Link>
            {ACCESSORY_CATEGORIES.map((c) => (
              <Link
                key={c.code}
                href={`/phu-kien?category=${c.code}`}
                className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                  sp.category === c.code
                    ? "border-[#004C97] bg-[#004C97] text-white shadow-2xs"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {c.label}
              </Link>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white via-white/80 to-transparent sm:hidden" />
        </div>

        <div className="mt-4">
          <Suspense fallback={<div className="h-24 rounded-xl bg-slate-100" />}>
            <AccessoryFilters />
          </Suspense>
        </div>

        {accessories.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-700">
              Không tìm thấy phụ kiện phù hợp.
            </p>
            <Link
              href="/phu-kien"
              className="mt-3 inline-flex rounded-lg bg-[#004C97] px-4 py-2 text-xs font-bold text-white"
            >
              Xem tất cả phụ kiện
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {accessories.map((acc) => (
              <AccessoryCard key={acc.id} accessory={acc} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
