import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const startedAt = Date.now();
  let dbConnected = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbConnected = false;
  }
  const dbLatencyMs = Date.now() - startedAt;

  const [users, newQuotesCount, profileCount, accessoryCount, quoteCount] =
    await Promise.all([
      prisma.adminUser.findMany({
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
        },
      }),
      prisma.quoteRequest.count({ where: { status: "NEW" } }),
      prisma.aluminumProfile.count(),
      prisma.accessory.count(),
      prisma.quoteRequest.count(),
    ]);

  const jwtSecret = process.env.JWT_SECRET || "";
  const jwtStrong =
    jwtSecret.length >= 32 &&
    !jwtSecret.includes("change-this") &&
    !jwtSecret.includes("fallback");

  const r2Configured = Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  );

  const resendConfigured = Boolean(process.env.RESEND_API_KEY);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://nhomdinhhinh.ttivietnam.vn";

  return (
    <AdminShell
      adminEmail={session.email}
      newQuotesCount={newQuotesCount}
      breadcrumb="Cài đặt & Bảo mật"
      title="Cài Đặt Hệ Thống & Tài Khoản"
      subtitle="Đổi mật khẩu, quản lý tài khoản nhân viên kinh doanh và kiểm tra sức khỏe vận hành Production."
    >
      <AdminSettingsClient
        currentUserId={session.userId}
        currentUserRole={session.role}
        initialUsers={users.map((u) => ({
          ...u,
          createdAt: u.createdAt.toISOString(),
        }))}
        diagnostics={{
          dbConnected,
          dbLatencyMs,
          profileCount,
          accessoryCount,
          quoteCount,
          r2Configured,
          resendConfigured,
          jwtStrong,
          siteUrl,
        }}
      />
    </AdminShell>
  );
}
