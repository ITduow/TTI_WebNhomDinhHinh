"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, AlertCircle, ArrowLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COMPANY_INFO } from "@/lib/constants";
import { TtiLogo } from "@/components/brand/TtiLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@ttivietnam.vn");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Đăng nhập thất bại.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Showcase Panel */}
      <div className="relative hidden overflow-hidden bg-[#002F6C] p-12 text-white lg:col-span-6 lg:flex lg:flex-col lg:justify-between">
        <img
          src="/images/factory/tti-warehouse-wide.jpg"
          alt="Kho xưởng TTI Việt Nam"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#002F6C] via-[#002F6C]/90 to-[#004C97]/60" />

        <div className="relative z-10">
          <TtiLogo variant="dark" className="h-12 w-auto" />
        </div>

        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#004C97]/40 px-3 py-1 text-xs font-semibold text-sky-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Hệ thống quản trị nội bộ B2B
          </div>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight">
            Trung Tâm Báo Giá, Tối Ưu Phôi Cắt &amp; Catalog Nhôm Định Hình
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Quản lý tập trung 21+ mã nhôm 6063-T5, lập báo giá VAT linh hoạt
            theo VNĐ/m hoặc VNĐ/kg và xuất lệnh cắt xưởng 1D ngay trên trình
            duyệt.
          </p>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          <div className="font-bold text-slate-200">{COMPANY_INFO.name}</div>
          <div>MST: {COMPANY_INFO.taxCode} • Biên Hòa, Đồng Nai</div>
        </div>
      </div>

      {/* Right Clean Login Form */}
      <div className="bg-tech-grid flex flex-col items-center justify-center px-6 py-12 lg:col-span-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5">
          <div className="mb-6 lg:hidden">
            <TtiLogo variant="light" className="h-10 w-auto" />
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">
            Đăng nhập Quản trị
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Dành riêng cho bộ phận kinh doanh &amp; kỹ thuật {COMPANY_INFO.shortName}.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Email quản trị
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ttivietnam.vn"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Mật khẩu
              </label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="cta"
              size="lg"
              disabled={loading}
              className="mt-2 w-full"
            >
              <Lock className="h-4 w-4" />
              {loading ? "Đang xác thực..." : "Đăng nhập hệ thống"}
            </Button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#004C97]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Quay về website khách hàng
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
