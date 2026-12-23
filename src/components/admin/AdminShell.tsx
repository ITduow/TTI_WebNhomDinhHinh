"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FileSpreadsheet,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Scissors,
  UserCheck,
  Search,
  MapPin,
  ChevronRight,
  ArrowRight,
  Database,
  Settings,
  BookOpen,
} from "lucide-react";
import { TtiLogo } from "@/components/brand/TtiLogo";
import { COMPANY_INFO } from "@/lib/constants";

interface AdminShellProps {
  adminEmail: string;
  newQuotesCount?: number;
  title: string;
  subtitle?: string;
  breadcrumb?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

const QUICK_COMMANDS = [
  {
    label: "Tổng quan & Biểu đồ kinh doanh",
    href: "/admin",
    group: "Điều hướng",
    icon: LayoutDashboard,
  },
  {
    label: "Quản lý Đơn báo giá & Lệnh cắt xưởng",
    href: "/admin/quotes",
    group: "Điều hướng",
    icon: FileSpreadsheet,
  },
  {
    label: "Quản lý Catalog Nhôm & Phụ kiện",
    href: "/admin/products",
    group: "Điều hướng",
    icon: Layers,
  },
  {
    label: "Quản lý Bài viết Kỹ thuật & SEO",
    href: "/admin/articles",
    group: "Điều hướng",
    icon: BookOpen,
  },
  {
    label: "Cài đặt, Đổi mật khẩu & Tài khoản nhân viên",
    href: "/admin/settings",
    group: "Điều hướng",
    icon: Settings,
  },
  {
    label: "Mở Công cụ Bảng Cắt Pro (Khách hàng)",
    href: "/bang-cat-bao-gia",
    group: "Trang công khai",
    icon: Scissors,
  },
  {
    label: "Xem Trang Giới Thiệu & Kho Xưởng",
    href: "/gioi-thieu",
    group: "Trang công khai",
    icon: MapPin,
  },
];

export function AdminShell({
  adminEmail,
  newQuotesCount = 0,
  title,
  subtitle,
  breadcrumb,
  headerAction,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [skuHits, setSkuHits] = useState<
    Array<{ id: string; sku: string; slug: string; name: string; series: string }>
  >([]);

  // Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!cmdOpen || !cmdQuery.trim()) {
      setSkuHits([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(cmdQuery.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          setSkuHits((data.profiles || []).slice(0, 5));
        }
      } catch {
        // silent
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [cmdOpen, cmdQuery]);

  const navItems = [
    {
      href: "/admin",
      label: "Tổng quan & Thống kê",
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: "/admin/quotes",
      label: "Đơn báo giá & Lệnh cắt",
      icon: FileSpreadsheet,
      exact: false,
      badge: newQuotesCount > 0 ? newQuotesCount : undefined,
    },
    {
      href: "/admin/products",
      label: "Catalog Nhôm & Phụ kiện",
      icon: Layers,
      exact: false,
    },
    {
      href: "/admin/articles",
      label: "Bài viết Kỹ thuật SEO",
      icon: BookOpen,
      exact: false,
    },
    {
      href: "/admin/settings",
      label: "Cài đặt & Tài khoản",
      icon: Settings,
      exact: false,
    },
  ];

  const filteredCommands = QUICK_COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = () => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#002F6C] text-slate-200">
      {/* Subtle Top Cobalt Glow */}
      <div className="pointer-events-none absolute -top-20 -left-16 h-52 w-52 rounded-full bg-[#0A6ED1]/20 blur-3xl" />

      {/* Brand Block */}
      <div className="relative flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <TtiLogo variant="dark" className="h-9 w-auto" />
          <div className="border-l border-white/15 pl-2.5 leading-tight">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-sky-400">
              TTI PORTAL
            </div>
            <div className="text-xs font-extrabold text-white">
              Quản Trị B2B
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick Command Search Button inside Sidebar */}
      <div className="relative px-3.5 pt-3.5">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setCmdOpen(true);
          }}
          className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 transition-colors hover:border-sky-400/40 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-sky-400" />
            Tìm nhanh...
          </span>
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="relative flex-1 space-y-1 p-3">
        <div className="px-3 pb-1.5 pt-2 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Kinh doanh &amp; Xưởng
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`group flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                active
                  ? "bg-gradient-to-r from-[#004C97] to-[#0A6ED1] text-white shadow-md shadow-sky-950/50 ring-1 ring-sky-300/25"
                  : "text-slate-300 hover:bg-white/6 hover:text-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-sky-100" : "text-slate-400 group-hover:text-sky-300"
                  }`}
                />
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-300 px-1.5 font-mono text-[10px] font-extrabold text-[#002F6C]">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="px-3 pb-1.5 pt-5 font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Kênh khách hàng
        </div>
        <Link
          href="/bang-cat-bao-gia"
          target="_blank"
          className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/6 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            <Scissors className="h-3.5 w-3.5 text-sky-400" />
            Công cụ Bảng Cắt Pro
          </span>
          <ExternalLink className="h-3 w-3 text-slate-500" />
        </Link>
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/6 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
            Trang chủ TTI Việt Nam
          </span>
        </Link>
        <a
          href={COMPANY_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/6 hover:text-white"
        >
          <span className="flex items-center gap-2.5">
            <MapPin className="h-3.5 w-3.5 text-sky-400" />
            Hồ sơ Google Maps
          </span>
          <ExternalLink className="h-3 w-3 text-slate-500" />
        </a>
      </nav>

      {/* System Status + Admin Profile Footer */}
      <div className="relative border-t border-white/10 p-3.5">
        <div className="mb-2.5 flex items-center justify-between rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-400/20">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            PostgreSQL Live
          </span>
          <Database className="h-3 w-3 opacity-80" />
        </div>

        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5 ring-1 ring-white/5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#004C97] to-[#0A6ED1] text-white shadow-xs">
            <UserCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-white">
              Quản trị viên TTI
            </div>
            <div className="truncate font-mono text-[10px] text-slate-400">
              {adminEmail}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-red-500/40 hover:bg-red-600/90 hover:text-white cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Đăng xuất
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw]">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Crisp Top Brand Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#004C97] via-[#0EA5E9] to-[#004C97]" />

        {/* Sticky Topbar */}
        <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 px-3.5 py-3 backdrop-blur-xs sm:px-6 sm:py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden cursor-pointer"
                aria-label="Mở menu quản trị"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-slate-400 sm:text-[11px]">
                  <span>TTI Admin</span>
                  <ChevronRight className="h-3 w-3 shrink-0" />
                  <span className="truncate text-[#004C97]">{breadcrumb || title}</span>
                </div>
                <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="hidden h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-500 transition-colors hover:border-[#004C97]/40 hover:bg-white hover:text-slate-800 sm:inline-flex cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <span>Tra nhanh...</span>
                <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  Ctrl K
                </kbd>
              </button>
              {headerAction}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>

      {/* Global Command Palette Modal (Ctrl+K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-20">
          <div
            className="fixed inset-0"
            onClick={() => setCmdOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 text-[#004C97]" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Nhập trang cần mở hoặc mã nhôm (VD: 30x30B, 45x45)..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded px-1.5 py-0.5 font-mono text-[10px] text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {skuHits.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase text-slate-400">
                    Mã nhôm định hình
                  </div>
                  {skuHits.map((p) => (
                    <Link
                      key={p.id}
                      href={`/san-pham/${p.slug}`}
                      target="_blank"
                      onClick={() => setCmdOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-[#E6F0FA] hover:text-[#004C97]"
                    >
                      <span>
                        <span className="font-mono font-extrabold text-[#004C97]">
                          {p.sku}
                        </span>{" "}
                        — {p.name} (Hệ {p.series})
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}

              <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase text-slate-400">
                Truy cập nhanh
              </div>
              {filteredCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <Link
                    key={cmd.href}
                    href={cmd.href}
                    onClick={() => setCmdOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-[#E6F0FA] hover:text-[#004C97]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#004C97]" />
                      {cmd.label}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {cmd.group}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
