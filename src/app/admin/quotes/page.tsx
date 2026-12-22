import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  QuotesManagerClient,
  type AdminQuoteRecord,
} from "@/components/admin/QuotesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const quotes = await prisma.quoteRequest.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const newQuotesCount = quotes.filter((q) => q.status === "NEW").length;

  const serialized: AdminQuoteRecord[] = quotes.map((q) => ({
    ...q,
    createdAt: q.createdAt.toISOString(),
  }));

  return (
    <AdminShell
      adminEmail={session.email}
      newQuotesCount={newQuotesCount}
      title="Trung Tâm Báo Giá & Lệnh Cắt Xưởng"
      subtitle="Theo dõi Pipeline Kanban, tính giá nhanh theo VNĐ/m hoặc VNĐ/kg kèm VAT và in PDF Báo giá / Lệnh cắt 1D."
    >
      <QuotesManagerClient initialQuotes={serialized} />
    </AdminShell>
  );
}
