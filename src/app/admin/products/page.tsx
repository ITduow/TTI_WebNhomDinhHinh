import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ProductsManagerClient,
  type AdminProfileItem,
} from "@/components/admin/ProductsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [profilesRaw, accessories, newQuotesCount] = await Promise.all([
    prisma.aluminumProfile.findMany({
      orderBy: [{ series: "asc" }, { sku: "asc" }],
      include: { accessories: { select: { accessoryId: true } } },
    }),
    prisma.accessory.findMany({
      orderBy: [{ category: "asc" }, { sku: "asc" }],
    }),
    prisma.quoteRequest.count({ where: { status: "NEW" } }),
  ]);

  const profiles: AdminProfileItem[] = profilesRaw.map((p) => ({
    ...p,
    accessoryIds: p.accessories.map((a) => a.accessoryId),
  }));

  return (
    <AdminShell
      adminEmail={session.email}
      newQuotesCount={newQuotesCount}
      title="Quản Lý Catalog Nhôm Định Hình & Phụ Kiện"
      subtitle="Tìm lọc nhanh, bật/tắt nổi bật 1 chạm, tải ảnh có xem trước và tự động gán phụ kiện cùng hệ."
    >
      <ProductsManagerClient
        initialProfiles={profiles}
        initialAccessories={accessories}
      />
    </AdminShell>
  );
}
