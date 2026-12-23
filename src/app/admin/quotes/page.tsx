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

  const [quotes, profiles, accessories] = await Promise.all([
    prisma.quoteRequest.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.aluminumProfile.findMany({
      select: {
        sku: true,
        name: true,
        series: true,
        slotWidthMm: true,
        weightPerMeterKg: true,
        standardLengthM: true,
      },
      orderBy: [{ series: "asc" }, { sku: "asc" }],
    }),
    prisma.accessory.findMany({
      select: {
        sku: true,
        name: true,
        category: true,
        unit: true,
      },
      orderBy: [{ category: "asc" }, { sku: "asc" }],
    }),
  ]);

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
      subtitle="Theo dõi Pipeline Kanban, soạn/thêm dòng nhôm & phụ kiện trực tiếp, tính giá kèm VAT và gửi Email Báo Giá / In Lệnh Cắt 1D."
    >
      <QuotesManagerClient
        initialQuotes={serialized}
        catalogProfiles={profiles}
        catalogAccessories={accessories}
      />
    </AdminShell>
  );
}
