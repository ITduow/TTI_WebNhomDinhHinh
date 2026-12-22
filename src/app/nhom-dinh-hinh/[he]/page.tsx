import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Layers, Scissors } from "lucide-react";
import { resolveSeriesFromSlug, SERIES_LIST, SERIES_MAP } from "@/lib/constants";
import { getProfilesFiltered } from "@/lib/queries";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { CatalogResultsView } from "@/components/catalog/CatalogResultsView";

export const dynamic = "force-dynamic";

interface SeriesPageProps {
  params: Promise<{ he: string }>;
  searchParams: Promise<{ slot?: string; grade?: string; q?: string }>;
}

export async function generateMetadata({
  params,
}: SeriesPageProps): Promise<Metadata> {
  const { he } = await params;
  const code = resolveSeriesFromSlug(he);
  const info = code ? SERIES_MAP.get(code) : null;
  if (!info) {
    return { title: "Không tìm thấy hệ nhôm" };
  }
  return {
    title: `${info.title} (${info.slotLabel}) | Hợp Kim 6063-T5`,
    description: `${info.summary} Hỗ trợ cắt theo quy cách, cung cấp đầy đủ phụ kiện lắp ráp đồng bộ tại TTI Việt Nam.`,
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
  const profiles = await getProfilesFiltered({
    series: seriesCode,
    slot: sp.slot ? Number(sp.slot) : undefined,
    grade: sp.grade,
    q: sp.q,
  });

  return (
    <div>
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
        <div className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          <Link
            href="/nhom-dinh-hinh"
            className="shrink-0 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 sm:py-1.5"
          >
            Tất cả hệ
          </Link>
          {SERIES_LIST.map((s) => (
            <Link
              key={s.code}
              href={`/nhom-dinh-hinh/${s.slug}`}
              className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-semibold transition-colors sm:py-1.5 ${
                s.code === seriesCode
                  ? "border-[#004C97] bg-[#004C97] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {s.label} <span className="opacity-70">({s.slotLabel})</span>
            </Link>
          ))}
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
      </div>
    </div>
  );
}
