import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ArticlesManagerClient,
  type AdminArticleRecord,
} from "@/components/admin/ArticlesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [articles, newQuotesCount, profiles] = await Promise.all([
    prisma.article.findMany({
      orderBy: { publishedAt: "desc" },
    }),
    prisma.quoteRequest.count({ where: { status: "NEW" } }),
    prisma.aluminumProfile.findMany({
      where: { isActive: true },
      select: { sku: true, name: true },
      orderBy: { sku: "asc" },
    }),
  ]);

  const serialized: AdminArticleRecord[] = articles.map((a) => ({
    ...a,
    publishedAt: a.publishedAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
  }));

  return (
    <AdminShell
      adminEmail={session.email}
      newQuotesCount={newQuotesCount}
      title="Quản Lý Bài Viết Kỹ Thuật & SEO"
      subtitle="Đăng bài hướng dẫn kỹ thuật 6063-T5, so sánh mã nhôm, gán SKU sản phẩm liên quan và xem trước hiển thị Google Search."
    >
      <ArticlesManagerClient
        initialArticles={serialized}
        availableSkus={profiles.map((p) => p.sku)}
      />
    </AdminShell>
  );
}
