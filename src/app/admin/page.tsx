import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Layers,
  FileSpreadsheet,
  ArrowRight,
  Bell,
  TrendingUp,
  Weight,
  BarChart3,
  Banknote,
  Printer,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { QUOTE_STATUS_LABELS } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "KH";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [profileCount, accessoryCount, allQuotes, topSkusRaw, allProfiles] =
    await Promise.all([
      prisma.aluminumProfile.count(),
      prisma.accessory.count(),
      prisma.quoteRequest.findMany({
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { items: true } } },
      }),
      prisma.quoteItem.groupBy({
        by: ["profileSku"],
        where: { itemType: "PROFILE" },
        _sum: { totalMeters: true, estimatedWeightKg: true, quantity: true },
        orderBy: { _sum: { totalMeters: "desc" } },
        take: 5,
      }),
      prisma.aluminumProfile.findMany({
        select: { sku: true, images: true, series: true },
      }),
    ]);

  const profileImageMap = new Map(
    allProfiles.map((p) => [
      p.sku.toLowerCase(),
      p.images?.[1] || p.images?.[0] || "/images/profiles/30x30b/section.png",
    ])
  );

  const newQuotesCount = allQuotes.filter((q) => q.status === "NEW").length;
  const quotedCount = allQuotes.filter((q) => q.status === "QUOTED").length;
  const wonQuotesCount = allQuotes.filter((q) => q.status === "WON").length;
  const cancelledCount = allQuotes.filter(
    (q) => q.status === "CANCELLED"
  ).length;
  const totalQuotesCount = allQuotes.length;
  const conversionRate =
    totalQuotesCount > 0
      ? Math.round((wonQuotesCount / totalQuotesCount) * 100)
      : 0;

  const totalRequestedKg = allQuotes.reduce(
    (sum, q) => sum + (q.estimatedWeightKg || 0),
    0
  );
  const totalRequestedMeters = allQuotes.reduce(
    (sum, q) => sum + (q.totalMeters || 0),
    0
  );
  const totalQuotedRevenueVnd = allQuotes.reduce(
    (sum, q) => sum + (q.grandTotalVnd || 0),
    0
  );

  // 7-day trend
  const today = new Date();
  const last7Days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getDate()).padStart(2, "0")}/${String(
      d.getMonth() + 1
    ).padStart(2, "0")}`;
    const count = allQuotes.filter(
      (q) => q.createdAt.toISOString().slice(0, 10) === key
    ).length;
    return { key, label, count, isToday: idx === 6 };
  });
  const maxDayCount = Math.max(1, ...last7Days.map((d) => d.count));

  const maxTopSkuMeters = Math.max(
    1,
    ...topSkusRaw.map((t) => t._sum.totalMeters || 0)
  );

  const recentQuotes = allQuotes.slice(0, 8);

  const pipelineSegments = [
    {
      key: "NEW",
      label: "Mới tiếp nhận",
      count: newQuotesCount,
      color: "bg-[#0A6ED1]",
      dot: "bg-[#0A6ED1]",
    },
    {
      key: "QUOTED",
      label: "Đã báo giá",
      count: quotedCount,
      color: "bg-[#004C97]",
      dot: "bg-[#004C97]",
    },
    {
      key: "WON",
      label: "Đã chốt đơn",
      count: wonQuotesCount,
      color: "bg-emerald-500",
      dot: "bg-emerald-500",
    },
    {
      key: "CANCELLED",
      label: "Đã hủy",
      count: cancelledCount,
      color: "bg-slate-300",
      dot: "bg-slate-400",
    },
  ];

  return (
    <AdminShell
      adminEmail={session.email}
      newQuotesCount={newQuotesCount}
      breadcrumb="Tổng quan"
      title="Trung Tâm Điều Hành Kinh Doanh B2B"
      subtitle="Theo dõi đơn cắt nhôm, sản lượng phôi 6m và hiệu suất chốt báo giá TTI Việt Nam."
      headerAction={
        <Link
          href="/admin/quotes"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#004C97] to-[#0A6ED1] px-3.5 text-xs font-bold text-white shadow-xs transition-all hover:from-[#003F7F] hover:to-[#0369A1]"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Xử lý đơn ({newQuotesCount} mới)
        </Link>
      }
    >
      {/* Executive Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#002F6C] p-4 text-white shadow-md sm:p-6">
        <img
          src="/images/factory/tti-warehouse-wide.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#002F6C] via-[#002F6C]/92 to-[#004C97]/60" />

        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#004C97]/40 px-3 py-1 font-mono text-[11px] font-semibold text-sky-200">
              <Calendar className="h-3.5 w-3.5 text-sky-300" />
              {today.toLocaleDateString("vi-VN", {
                weekday: "long",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </div>
            <h2 className="mt-3 text-xl font-extrabold tracking-tight sm:text-2xl">
              Xin chào đội ngũ kinh doanh TTI INDUSTRIAL
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
              Hiện có{" "}
              <strong className="text-sky-300">
                {newQuotesCount} đơn báo giá mới
              </strong>{" "}
              đang chờ lập giá &amp; gửi phản hồi Zalo/Email cho khách hàng. Tổng
              lượng nhôm yêu cầu qua hệ thống đạt{" "}
              <strong className="text-white">
                {formatNumber(totalRequestedMeters, 1)} mét (~
                {formatNumber(totalRequestedKg, 1)} kg)
              </strong>
              .
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
            <Link
              href="/admin/quotes"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0A6ED1] to-[#0EA5E9] px-4 text-xs font-bold text-white shadow-md hover:from-[#0369A1] hover:to-[#0A6ED1] sm:w-auto"
            >
              <Bell className="h-4 w-4" />
              Mở Trung Tâm Báo Giá
            </Link>
            <Link
              href="/admin/products"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20 sm:w-auto"
            >
              <Layers className="h-4 w-4 text-sky-300" />
              Quản Lý {profileCount} Mã Nhôm
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Sleek Executive KPI Cards */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Đơn chờ báo giá
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-[#0A6ED1] ring-1 ring-sky-100">
              <Bell className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-slate-900 tabular-nums">
              {newQuotesCount}
            </span>
            <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-[#0A6ED1]">
              Cần xử lý
            </span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Tổng {totalQuotesCount} đơn đã tiếp nhận trên hệ thống
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Giá trị báo giá đã lập
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
              <Banknote className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-extrabold text-slate-900 tabular-nums">
              {totalQuotedRevenueVnd > 0
                ? `${formatNumber(totalQuotedRevenueVnd, 0)}₫`
                : "0 ₫"}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            Tỷ lệ chốt đơn (WON):{" "}
            <strong className="font-mono text-emerald-600">
              {conversionRate}%
            </strong>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Sản lượng nhôm yêu cầu
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0FA] text-[#004C97] ring-1 ring-[#BFDBFE]">
              <Weight className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="font-mono text-3xl font-extrabold text-[#004C97] tabular-nums">
              {formatNumber(totalRequestedKg, 1)}
            </span>
            <span className="text-xs font-bold text-slate-400">kg</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            Tổng chiều dài:{" "}
            <strong className="font-mono text-slate-800">
              {formatNumber(totalRequestedMeters, 1)} m
            </strong>{" "}
            (~{Math.ceil(totalRequestedMeters / 6)} cây 6m)
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Danh mục kỹ thuật TTI
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 ring-1 ring-slate-200">
              <Layers className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-slate-900 tabular-nums">
              {profileCount}
            </span>
            <span className="text-xs font-bold text-slate-400">
              mã nhôm • {accessoryCount} phụ kiện
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Đủ Hệ 15 – Hệ 80 sẵn kho
          </div>
        </div>
      </div>

      {/* Analytics Row: 7-Day Trend + Pipeline Breakdown | Top 5 SKUs with Thumbnails */}
      <div className="mt-5 grid gap-5 lg:grid-cols-12">
        {/* Left: 7-Day Volume Chart + Status Pipeline Segmented Bar */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                  <BarChart3 className="h-4 w-4 text-[#004C97]" />
                  Xu Hướng Đơn Báo Giá 7 Ngày Gần Nhất
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Lượng bảng cắt nhôm định hình khách gửi trực tuyến theo ngày
                </p>
              </div>
              <span className="rounded-lg bg-[#E6F0FA] px-2.5 py-1 font-mono text-[11px] font-bold text-[#004C97]">
                7 ngày qua
              </span>
            </div>

            {/* Clean Chart with Dashed Horizontal Guide Lines */}
            <div className="relative mt-6">
              <div className="pointer-events-none absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between">
                <div className="border-t border-dashed border-slate-200" />
                <div className="border-t border-dashed border-slate-200" />
                <div className="border-t border-slate-200" />
              </div>

              <div className="relative grid h-44 grid-cols-7 items-end gap-3 px-2">
                {last7Days.map((day) => {
                  const heightPct =
                    day.count > 0
                      ? Math.max(18, Math.round((day.count / maxDayCount) * 100))
                      : 6;
                  return (
                    <div
                      key={day.key}
                      className="group flex h-full flex-col items-center justify-end gap-1.5"
                    >
                      <span
                        className={`font-mono text-xs font-extrabold tabular-nums ${
                          day.count > 0 ? "text-[#004C97]" : "text-slate-300"
                        }`}
                      >
                        {day.count}
                      </span>
                      <div className="flex w-full max-w-[44px] flex-1 items-end">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-xl transition-all duration-200 ${
                            day.count > 0
                              ? "bg-gradient-to-t from-[#004C97] via-[#0A6ED1] to-[#38BDF8] shadow-xs group-hover:brightness-110"
                              : "bg-slate-100"
                          }`}
                        />
                      </div>
                      <span
                        className={`font-mono text-[11px] ${
                          day.isToday
                            ? "font-extrabold text-[#004C97]"
                            : "font-medium text-slate-500"
                        }`}
                      >
                        {day.isToday ? "Hôm nay" : day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Pipeline Status Distribution Bar */}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700">
                Phân bổ trạng thái đơn báo giá
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Tổng {totalQuotesCount} đơn
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
              {pipelineSegments.map((seg) => {
                const pct =
                  totalQuotesCount > 0
                    ? (seg.count / totalQuotesCount) * 100
                    : 0;
                if (pct <= 0) return null;
                return (
                  <div
                    key={seg.key}
                    style={{ width: `${pct}%` }}
                    title={`${seg.label}: ${seg.count} đơn`}
                    className={`${seg.color} transition-all`}
                  />
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[11px]">
              {pipelineSegments.map((seg) => (
                <span
                  key={seg.key}
                  className="inline-flex items-center gap-1.5 text-slate-600"
                >
                  <span className={`h-2 w-2 rounded-full ${seg.dot}`} />
                  {seg.label}:{" "}
                  <strong className="font-mono text-slate-900">
                    {seg.count}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Top 5 Requested Aluminum SKUs with Real Cross-Section Thumbnails */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                Top Mã Nhôm Yêu Cầu Cắt Nhiều Nhất
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Gợi ý ưu tiên dự trữ tồn kho cây nguyên 6m
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[#004C97] hover:underline"
            >
              Catalog →
            </Link>
          </div>

          <div className="mt-5 space-y-3.5">
            {topSkusRaw.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
                Chưa có dữ liệu cắt nhôm.
              </div>
            ) : (
              topSkusRaw.map((row, idx) => {
                const meters = row._sum.totalMeters || 0;
                const weight = row._sum.estimatedWeightKg || 0;
                const bars6m = Math.ceil(meters / 6);
                const pct = Math.max(
                  10,
                  Math.round((meters / maxTopSkuMeters) * 100)
                );
                const thumb =
                  profileImageMap.get(row.profileSku.toLowerCase()) ||
                  "/images/profiles/30x30b/section.png";

                return (
                  <div
                    key={row.profileSku}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                  >
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                      <img
                        src={thumb}
                        alt={row.profileSku}
                        className="h-full w-full object-contain"
                      />
                      <span className="absolute -left-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#002F6C] font-mono text-[9px] font-bold text-white">
                        {idx + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-extrabold text-[#004C97]">
                          {row.profileSku}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-800 tabular-nums">
                          {formatNumber(meters, 1)} m{" "}
                          <span className="font-normal text-slate-400">
                            (~{bars6m} cây 6m)
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#004C97] to-[#0EA5E9]"
                        />
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                        <span>{row._sum.quantity || 0} đoạn cắt</span>
                        <span className="font-mono font-semibold text-[#0A6ED1]">
                          ~{formatNumber(weight, 1)} kg
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Recent Quotes Table with Avatars & Quick Actions */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              Yêu Cầu Báo Giá &amp; Bảng Cắt Gần Đây
            </h2>
            <p className="text-[11px] text-slate-500">
              Cập nhật real-time khi khách gửi từ Công cụ Bảng Cắt hoặc Form
              nhanh
            </p>
          </div>
          <Link
            href="/admin/quotes"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-[#004C97] hover:border-[#004C97] hover:bg-[#E6F0FA]"
          >
            Xem tất cả ({totalQuotesCount}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Khách hàng / Doanh nghiệp</th>
                <th className="px-4 py-3">Mã đơn &amp; Liên hệ</th>
                <th className="px-4 py-3 text-right">Khối lượng cắt</th>
                <th className="px-4 py-3 text-right">Giá báo (VAT)</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-5 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentQuotes.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    Chưa có yêu cầu báo giá nào.
                  </td>
                </tr>
              ) : (
                recentQuotes.map((q) => {
                  const st = QUOTE_STATUS_LABELS[q.status] || {
                    label: q.status,
                    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
                  };
                  return (
                    <tr
                      key={q.id}
                      className="transition-colors hover:bg-[#E6F0FA]/30"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F0FA] font-mono text-xs font-extrabold text-[#004C97]">
                            {getInitials(q.companyName || q.customerName)}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-bold text-slate-900">
                              {q.customerName}
                            </div>
                            <div className="truncate text-[11px] text-slate-500">
                              {q.companyName || "Khách lẻ / Xưởng cơ khí"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-extrabold text-[#004C97]">
                          {q.quoteCode}
                        </div>
                        <div className="font-mono text-[11px] text-slate-600">
                          {q.phone}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                        <div className="font-bold text-slate-900">
                          {formatNumber(q.totalMeters, 2)} m
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ~{formatNumber(q.estimatedWeightKg, 1)} kg (
                          {q._count.items} dòng)
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-extrabold text-slate-900 tabular-nums">
                        {q.grandTotalVnd > 0 ? (
                          <span className="text-[#004C97]">
                            {formatNumber(q.grandTotalVnd, 0)} ₫
                          </span>
                        ) : (
                          <span className="text-xs font-normal text-slate-400">
                            Chưa lập giá
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.badgeClass}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href="/admin/quotes"
                            className="inline-flex h-8 items-center rounded-lg bg-[#004C97] px-3 text-[11px] font-bold text-white hover:bg-[#003C78]"
                          >
                            Mở xử lý
                          </Link>
                          <Link
                            href={`/admin/quotes/${q.id}/print?type=quote`}
                            target="_blank"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-[#004C97] hover:text-[#004C97]"
                            title="In báo giá PDF"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
