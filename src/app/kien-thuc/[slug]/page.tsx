import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Calendar,
  ListTree,
  Scissors,
  Phone,
  Scale,
} from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { getArticleBySlug } from "@/lib/queries";
import { DEFAULT_OG_IMAGE, getSiteUrl, toAbsoluteUrl } from "@/lib/seo";
import {
  ARTICLE_CATEGORY_MAP,
  ArticleContentRenderer,
  extractArticleToc,
} from "@/components/knowledge/ArticleContentRenderer";
import { ProfileCard } from "@/components/catalog/ProfileCard";

export const dynamic = "force-dynamic";

interface ArticleDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ArticleDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getArticleBySlug(slug);
  if (!result) return { title: "Không tìm thấy bài viết kỹ thuật" };

  const { article } = result;
  const title = article.metaTitle || article.title;
  const description = article.metaDescription || article.excerpt;
  const coverUrl = toAbsoluteUrl(article.coverImage || DEFAULT_OG_IMAGE);

  return {
    title,
    description,
    alternates: {
      canonical: `/kien-thuc/${article.slug}`,
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/kien-thuc/${article.slug}`,
      publishedTime: article.publishedAt.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      images: [{ url: coverUrl, alt: article.title }],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: ArticleDetailPageProps) {
  const { slug } = await params;
  const result = await getArticleBySlug(slug);
  if (!result) notFound();

  const { article, relatedProfiles, otherArticles } = result;
  const siteUrl = getSiteUrl();
  const toc = extractArticleToc(article.content);
  const categoryLabel =
    ARTICLE_CATEGORY_MAP.get(article.category) || article.category;
  const coverUrl = toAbsoluteUrl(article.coverImage || DEFAULT_OG_IMAGE);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: [coverUrl],
    datePublished: article.publishedAt.toISOString(),
    dateModified: article.updatedAt.toISOString(),
    author: {
      "@type": "Organization",
      name: COMPANY_INFO.name,
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: COMPANY_INFO.name,
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/icon-512.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/kien-thuc/${article.slug}`,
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
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: `${siteUrl}/kien-thuc/${article.slug}`,
      },
    ],
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Breadcrumb Bar */}
      <div className="border-b border-[#DCE5F0] bg-[#F8FAFD]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-600">
          <nav className="flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-[#004C97]">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/kien-thuc" className="hover:text-[#004C97]">
              Kiến thức kỹ thuật
            </Link>
            <span>/</span>
            <span className="font-bold text-[#002F6C] line-clamp-1 max-w-xs sm:max-w-md">
              {article.title}
            </span>
          </nav>
          <Link
            href="/kien-thuc"
            className="inline-flex items-center gap-1 font-semibold text-[#004C97] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Tất cả bài viết
          </Link>
        </div>
      </div>

      <article className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main Column */}
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Link
                href={`/kien-thuc?category=${article.category}`}
                className="rounded-md bg-[#004C97] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white"
              >
                {categoryLabel}
              </Link>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-[#004C97]" />
                {new Date(article.publishedAt).toLocaleDateString("vi-VN")}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="h-3.5 w-3.5 text-[#004C97]" />
                {article.readingMinutes} phút đọc
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold leading-tight text-[#002F6C] sm:text-3xl">
              {article.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {article.excerpt}
            </p>

            {article.coverImage && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-[#DCE5F0] bg-[#F8FAFD]">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="max-h-[400px] w-full object-cover"
                />
              </div>
            )}

            {/* Mobile/Inline TOC */}
            {toc.length > 0 && (
              <div className="mt-6 rounded-xl border border-[#DCE5F0] bg-[#F4F8FC] p-4 lg:hidden">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
                  <ListTree className="h-4 w-4 text-[#004C97]" />
                  Mục lục bài viết
                </div>
                <ol className="mt-2.5 space-y-1.5 pl-4 list-decimal text-xs font-semibold text-[#004C97]">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Markdown Content */}
            <div className="mt-6">
              <ArticleContentRenderer content={article.content} />
            </div>

            {/* Bottom B2B CTA Box */}
            <div className="mt-10 rounded-2xl border border-[#C6DCF4] bg-[#F4F8FC] p-6">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#004C97]">
                Cần báo giá nhanh &amp; cắt lẻ CNC ±0.5mm tại Biên Hòa?
              </div>
              <h2 className="mt-1 text-lg font-extrabold text-[#002F6C]">
                Nhập danh sách cắt 1D hoặc gửi bản vẽ trực tiếp cho Phòng Kinh Doanh TTI
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                Hệ thống tự tính số cây nguyên 6m (đã trừ mạch cắt 5mm), tổng trọng
                lượng kg và gửi thẳng về kho TTI phản hồi báo giá VAT trong 15–30 phút.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/bang-cat-bao-gia"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#004C97] px-4 text-xs font-bold text-white hover:bg-[#002F6C]"
                >
                  <Scissors className="h-4 w-4" />
                  Mở Công Cụ Bảng Cắt 1D
                </Link>
                <a
                  href={COMPANY_INFO.hotlines[0].zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#004C97] bg-white px-4 text-xs font-bold text-[#004C97] hover:bg-[#F4F8FC]"
                >
                  <Phone className="h-4 w-4" />
                  Zalo Mrs. Châu: {COMPANY_INFO.hotlines[0].phone}
                </a>
              </div>
            </div>
          </div>

          {/* Sticky Sidebar (Desktop) */}
          <aside className="space-y-5 lg:col-span-4">
            {toc.length > 0 && (
              <div className="hidden rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-5 lg:sticky lg:top-24 lg:block">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
                  <ListTree className="h-4 w-4 text-[#004C97]" />
                  Mục lục bài viết
                </div>
                <ol className="mt-3 space-y-2 pl-4 list-decimal text-xs font-semibold text-slate-700">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="hover:text-[#004C97] hover:underline"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 space-y-2 border-t border-[#DCE5F0] pt-4">
                  <Link
                    href="/bang-tra-trong-luong"
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-[#C6DCF4] bg-white px-3 py-2 text-xs font-bold text-[#004C97] hover:bg-[#F4F8FC]"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    Tra trọng lượng 87 mã 6063-T5
                  </Link>
                  <Link
                    href="/bang-cat-bao-gia"
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-[#004C97] px-3 py-2 text-xs font-bold text-white hover:bg-[#002F6C]"
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    Tính bảng cắt 1D miễn phí
                  </Link>
                </div>
              </div>
            )}

            {otherArticles.length > 0 && (
              <div className="rounded-xl border border-[#DCE5F0] bg-white p-5">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#002F6C]">
                  Bài viết kỹ thuật liên quan
                </div>
                <div className="mt-3 divide-y divide-[#EDF2F8]">
                  {otherArticles.map((other) => (
                    <Link
                      key={other.id}
                      href={`/kien-thuc/${other.slug}`}
                      className="block py-3 first:pt-0 last:pb-0 group"
                    >
                      <div className="font-mono text-[10px] font-bold uppercase text-[#004C97]">
                        {ARTICLE_CATEGORY_MAP.get(other.category) || other.category}
                      </div>
                      <div className="mt-0.5 text-xs font-bold leading-snug text-slate-800 group-hover:text-[#004C97]">
                        {other.title}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Linked Aluminum Profiles Mentioned in Article */}
        {relatedProfiles.length > 0 && (
          <section className="mt-12 border-t border-[#DCE5F0] pt-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#004C97]">
                  MÃ NHÔM ĐỀ CẬP TRONG BÀI
                </div>
                <h2 className="mt-1 text-xl font-extrabold text-[#002F6C]">
                  Sản phẩm sẵn kho TTI liên quan
                </h2>
              </div>
              <Link
                href="/nhom-dinh-hinh"
                className="text-xs font-bold text-[#004C97] hover:underline"
              >
                Xem đủ 87 mã nhôm →
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {relatedProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
