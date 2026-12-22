"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  FileSpreadsheet,
  LogOut,
  ExternalLink,
} from "lucide-react";

const ADMIN_LINKS = [
  { href: "/admin", label: "Tổng quan", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Nhôm & Phụ kiện", icon: Layers, exact: false },
  { href: "/admin/quotes", label: "Đơn cắt báo giá", icon: FileSpreadsheet, exact: false },
];

export function AdminNav({ adminEmail }: { adminEmail?: string }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#004C97] text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="rounded bg-white/15 px-2 py-1 font-mono text-xs font-bold">
              TTI ADMIN
            </span>
            <span className="hidden text-sm font-bold sm:inline">
              Quản Trị Nhôm Định Hình
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-white text-[#004C97]"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {adminEmail && (
            <span className="hidden text-slate-200 md:inline">{adminEmail}</span>
          )}
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded border border-white/25 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
          >
            Xem Website <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 rounded bg-slate-900/50 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất
          </button>
        </div>
      </div>
    </header>
  );
}
