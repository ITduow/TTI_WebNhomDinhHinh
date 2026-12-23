import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, ArrowRight, Scale, Scissors } from "lucide-react";
import { getPublishedArticles } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";
import {
  ARTICLE_CATEGORIES,
  ARTICLE_CATEGORY_MAP,
} from "@/components/knowledge/ArticleContentRenderer";

export const dynamic = "force-dynamic";

interface KnowledgeHubPageProps {
  searchParams: Promise<{ category?: string }>;
}

export async function generateMetadata({
  searchParams,
}: KnowledgeHubPageProps): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilter = Boolean(sp.category);
  return {
    title: "Kiến Thức Kỹ Thuật Nhôm Định Hình 6063-T5 & Hướng Dẫn Dự Toán",
    description:
      "Thư viện bài viết kỹ thuật cơ khí của TTI Việt Nam: bảng tra trọng lượng kg/m, so sánh nhôm 30x30/40x40/40x80, cách chọn phụ kiện rãnh 6/8/10mm và tối ưu cắt cây 6m.",
    alternates: {
      canonical: "/kien-thuc",
    },
    openGraph: {
      title: "Kiến Thức Kỹ Thuật Nhôm Định Hình Công Nghiệp | TTI Việt Nam",
      description:
        "Tài liệu chuyên sâu cho kỹ sư cơ khí và phòng thu mua B2B về nhôm định hình 6063-T5, phụ kiện lắp ráp và gia công cắt CNC.",
      url: "/kien-thuc",
    },
    ...(hasFilter ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function KnowledgeHubPage({
  searchParams,
}: KnowledgeHubPageProps) {
  const sp = await searchParams;
  const articles = await getPublishedArticles(sp.category);
  const siteUrl = getSiteUrl();

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Kiến Thức Kỹ Thuật Nhôm Định Hình TTI Việt Nam",
    url: `${siteUrl}/kien-thuc`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((art, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: art.title,
        url: `${siteUrl}/kien-thuc/${art.slug}`,
      })),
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
        name: "Kiến thức kỹ thuật",
        item: `${siteUrl}/kien-thuc`,
      },
    ],
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header Banner */}
      <section className="bg-industrial-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              Kiến thức kỹ thuật
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <BookOpen className="h-3.5 w-3.5" />
                THƯ VIỆN KỸ THUẬT CƠ KHÍ B2B
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
                Kiến Thức Nhôm Định Hình &amp; Hướng Dẫn Kỹ Thuật
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
                Tài liệu tra cứu trọng lượng, phân biệt tải trọng A/B/H, hướng dẫn
                chọn phụ kiện theo cỡ rãnh và cách tối ưu phôi cắt 6m từ đội ngũ kỹ
                thuật TTI Việt Nam.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/bang-tra-trong-luong"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
              >
                <Scale className="h-4 w-4" />
                Bảng tra trọng lượng 87 mã
              </Link>
              <Link
                href="/bang-cat-bao-gia"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#0A6ED1] px-4 text-xs font-bold text-white hover:bg-[#0369A1]"
              >
                <Scissors className="h-4 w-4" />
                Tính bảng cắt 1D
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* Category Filter Tabs */}
        <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          <Link
            href="/kien-thuc"
            className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              !sp.category
                ? "border-[#004C97] bg-[#004C97] text-white"
                : "border-[#DCE5F0] bg-white text-slate-700 hover:border-[#004C97]"
            }`}
          >
            Tất cả bài viết ({articles.length})
          </Link>
          {ARTICLE_CATEGORIES.map((c) => (
            <Link
              key={c.code}
              href={`/kien-thuc?category=${c.code}`}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                sp.category === c.code
                  ? "border-[#004C97] bg-[#004C97] text-white"
                  : "border-[#DCE5F0] bg-white text-slate-700 hover:border-[#004C97]"
              }`}
            >
              {c.label}
            </Link>
          ))}
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-10 text-center text-sm text-slate-600">
            Chưa có bài viết nào trong chuyên mục này.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((art) => (
              <article
                key={art.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#004C97] hover:shadow-md"
              >
                <Link
                  href={`/kien-thuc/${art.slug}`}
                  className="relative aspect-[16/9] overflow-hidden border-b border-[#EDF2F8] bg-[#F4F8FC]"
                >
                  <img
                    src={art.coverImage || "/images/factory/tti-racks-stock.jpg"}
                    alt={art.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-[#002F6C]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                    {ARTICLE_CATEGORY_MAP.get(art.category) || art.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-3 text-[11px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#004C97]" />
                      {art.readingMinutes} phút đọc
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(art.publishedAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>

                  <h2 className="mt-2 text-base font-extrabold leading-snug text-[#002F6C] group-hover:text-[#004C97]">
                    <Link href={`/kien-thuc/${art.slug}`}>{art.title}</Link>
                  </h2>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {art.excerpt}
                  </p>

                  {art.relatedSkus.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {art.relatedSkus.slice(0, 4).map((sku) => (
                        <span
                          key={sku}
                          className="rounded border border-[#DCE5F0] bg-[#F4F8FC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#004C97]"
                        >
                          {sku}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-4">
                    <Link
                      href={`/kien-thuc/${art.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#004C97] hover:underline"
                    >
                      Đọc bài phân tích chi tiết
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
