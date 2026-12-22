"use client";

import React, { useState } from "react";
import {
  KeyRound,
  Users,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Database,
  Mail,
  Cloud,
  Activity,
  Copy,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface StaffAccountItem {
  id: string;
  email: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface SystemDiagnostics {
  dbConnected: boolean;
  dbLatencyMs: number;
  profileCount: number;
  accessoryCount: number;
  quoteCount: number;
  r2Configured: boolean;
  resendConfigured: boolean;
  jwtStrong: boolean;
  siteUrl: string;
}

export function AdminSettingsClient({
  currentUserId,
  currentUserRole,
  initialUsers,
  diagnostics,
}: {
  currentUserId: string;
  currentUserRole: string;
  initialUsers: StaffAccountItem[];
  diagnostics: SystemDiagnostics;
}) {
  const [users, setUsers] = useState<StaffAccountItem[]>(initialUsers);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMessage, setPwdMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Add staff form state
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPassword, setStaffPassword] = useState("");
  const [staffRole, setStaffRole] = useState<"STAFF" | "ADMIN">("STAFF");
  const [staffSaving, setStaffSaving] = useState(false);
  const [staffMessage, setStaffMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [copiedHealth, setCopiedHealth] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMessage(null);
    if (newPassword.length < 8) {
      setPwdMessage({
        type: "err",
        text: "Mật khẩu mới phải có tối thiểu 8 ký tự.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdMessage({
        type: "err",
        text: "Mật khẩu xác nhận không khớp.",
      });
      return;
    }

    setPwdSaving(true);
    try {
      const res = await fetch("/api/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdMessage({
          type: "err",
          text: data.error || "Không thể đổi mật khẩu.",
        });
        return;
      }
      setPwdMessage({
        type: "ok",
        text: "Đã cập nhật mật khẩu thành công!",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwdMessage({ type: "err", text: "Lỗi kết nối máy chủ." });
    } finally {
      setPwdSaving(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffMessage(null);
    setStaffSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: staffName,
          email: staffEmail,
          password: staffPassword,
          role: staffRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStaffMessage({
          type: "err",
          text: data.error || "Không thể tạo tài khoản.",
        });
        return;
      }
      setUsers((prev) => [...prev, data.data]);
      setStaffName("");
      setStaffEmail("");
      setStaffPassword("");
      setStaffRole("STAFF");
      setStaffMessage({
        type: "ok",
        text: `Đã tạo tài khoản ${data.data.email} thành công.`,
      });
    } catch {
      setStaffMessage({ type: "err", text: "Lỗi kết nối máy chủ." });
    } finally {
      setStaffSaving(false);
    }
  };

  const handleDeleteUser = async (u: StaffAccountItem) => {
    if (!confirm(`Xóa tài khoản ${u.name} (${u.email})?`)) return;
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      setStaffMessage({
        type: "err",
        text: data.error || "Không thể xóa tài khoản.",
      });
      return;
    }
    setUsers((prev) => prev.filter((item) => item.id !== u.id));
    setStaffMessage({ type: "ok", text: `Đã xóa tài khoản ${u.email}.` });
  };

  const healthUrl = `${diagnostics.siteUrl.replace(/\/$/, "")}/api/health`;

  const copyHealthUrl = async () => {
    await navigator.clipboard.writeText(healthUrl);
    setCopiedHealth(true);
    setTimeout(() => setCopiedHealth(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Production Health & Security Diagnostics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">PostgreSQL DB</span>
            <Database className="h-4 w-4 text-[#004C97]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                diagnostics.dbConnected
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {diagnostics.dbConnected ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {diagnostics.dbConnected
                ? `Online (${diagnostics.dbLatencyMs}ms)`
                : "Mất kết nối"}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-500">
            {diagnostics.profileCount} mã nhôm • {diagnostics.accessoryCount} PK •{" "}
            {diagnostics.quoteCount} đơn
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Lưu trữ Cloudflare R2</span>
            <Cloud className="h-4 w-4 text-[#0A6ED1]" />
          </div>
          <div className="mt-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                diagnostics.r2Configured
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {diagnostics.r2Configured ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {diagnostics.r2Configured
                ? "Đã kết nối R2"
                : "Đang dùng Local /uploads"}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Khuyến nghị điền R2 key trong <code className="font-mono">.env</code>{" "}
            khi lên VPS.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Email Báo Giá (Resend)</span>
            <Mail className="h-4 w-4 text-[#004C97]" />
          </div>
          <div className="mt-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                diagnostics.resendConfigured
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {diagnostics.resendConfigured ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {diagnostics.resendConfigured
                ? "Đã kích hoạt"
                : "Chưa có RESEND_API_KEY"}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Gửi tự động về tiptopindustrials@gmail.com khi có đơn mới.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Bảo mật JWT Session</span>
            <ShieldCheck className="h-4 w-4 text-[#004C97]" />
          </div>
          <div className="mt-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                diagnostics.jwtStrong
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {diagnostics.jwtStrong ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {diagnostics.jwtStrong
                ? "Chuẩn Production"
                : "Đang dùng Secret mẫu"}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Rate-limit đăng nhập (5 lần/15p) &amp; báo giá (5 đơn/10p) đang bật.
          </p>
        </div>
      </div>

      {/* 2. Password & Staff Account Management */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Change My Password */}
        <form
          onSubmit={handleChangePassword}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 bg-[#002F6C] px-5 py-3.5 text-white">
            <KeyRound className="h-4 w-4 text-sky-300" />
            <h2 className="text-sm font-bold">Đổi Mật Khẩu Đăng Nhập</h2>
          </div>

          <div className="space-y-3.5 p-5 text-xs">
            {pwdMessage && (
              <div
                className={`rounded-lg border px-3 py-2 font-medium ${
                  pwdMessage.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {pwdMessage.text}
              </div>
            )}

            <div>
              <label className="mb-1 block font-bold text-slate-700">
                Mật khẩu hiện tại *
              </label>
              <Input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Nhập mật khẩu đang sử dụng"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-700">
                Mật khẩu mới (tối thiểu 8 ký tự) *
              </label>
              <Input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="VD: TTI@BienHoa2026!"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-700">
                Xác nhận mật khẩu mới *
              </label>
              <Input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              disabled={pwdSaving}
              className="w-full"
            >
              {pwdSaving ? "Đang cập nhật..." : "Lưu mật khẩu mới"}
            </Button>
          </div>
        </form>

        {/* Staff Accounts List & Create */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200 bg-[#002F6C] px-5 py-3.5 text-white">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-sky-300" />
              <h2 className="text-sm font-bold">
                Tài Khoản Quản Trị &amp; Kinh Doanh ({users.length})
              </h2>
            </div>
            <span className="font-mono text-[11px] text-sky-200">
              Mrs. Châu / Mrs. Trầm / Admin
            </span>
          </div>

          <div className="p-5 space-y-4 text-xs">
            {staffMessage && (
              <div
                className={`rounded-lg border px-3 py-2 font-medium ${
                  staffMessage.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {staffMessage.text}
              </div>
            )}

            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{u.name}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                          u.role === "ADMIN"
                            ? "bg-[#E6F0FA] text-[#004C97]"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {u.role}
                      </span>
                      {u.id === currentUserId && (
                        <span className="text-[10px] font-semibold text-emerald-600">
                          (Bạn)
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                      {u.email}
                    </div>
                  </div>

                  {currentUserRole === "ADMIN" && u.id !== currentUserId && (
                    <button
                      type="button"
                      onClick={() => handleDeleteUser(u)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      title="Xóa tài khoản"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {currentUserRole === "ADMIN" && (
              <form
                onSubmit={handleAddStaff}
                className="rounded-xl border border-[#DCE5F0] bg-[#F4F7FB] p-4 space-y-3"
              >
                <div className="font-bold text-[#002F6C]">
                  + Tạo tài khoản nhân viên kinh doanh mới
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Input
                    required
                    placeholder="Họ tên (VD: Mrs. Châu - Kinh doanh)"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                  />
                  <Input
                    type="email"
                    required
                    placeholder="Email đăng nhập (VD: chau@ttivietnam.vn)"
                    value={staffEmail}
                    onChange={(e) => setStaffEmail(e.target.value)}
                  />
                  <Input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Mật khẩu ban đầu (>= 8 ký tự)"
                    value={staffPassword}
                    onChange={(e) => setStaffPassword(e.target.value)}
                  />
                  <select
                    value={staffRole}
                    onChange={(e) =>
                      setStaffRole(e.target.value as "STAFF" | "ADMIN")
                    }
                    className="h-10 rounded-lg border border-[#C8D7E8] bg-white px-3 text-xs font-semibold text-[#002F6C]"
                  >
                    <option value="STAFF">Nhân viên kinh doanh (STAFF)</option>
                    <option value="ADMIN">Quản trị toàn quyền (ADMIN)</option>
                  </select>
                </div>
                <Button
                  type="submit"
                  variant="cta"
                  size="sm"
                  disabled={staffSaving}
                >
                  <Plus className="h-3.5 w-3.5" />
                  {staffSaving ? "Đang tạo..." : "Tạo tài khoản nhân viên"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* 3. Monitoring & Backup Quick Reference */}
      <div className="rounded-2xl border border-[#DCE5F0] bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#0A6ED1]" />
            <h3 className="text-sm font-bold text-[#002F6C]">
              Giám Sát Uptime &amp; Sao Lưu Dữ Liệu Hàng Ngày
            </h3>
          </div>
          <button
            type="button"
            onClick={copyHealthUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C8D7E8] bg-[#F4F7FB] px-3 py-1.5 font-mono text-xs font-bold text-[#004C97] hover:bg-[#E6F0FA] cursor-pointer"
          >
            {copiedHealth ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" /> Đã copy URL
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" /> {healthUrl}
              </>
            )}
          </button>
        </div>
        <div className="mt-3 grid gap-3 text-xs text-slate-600 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="font-bold text-slate-800">
              1. Gắn UptimeRobot (Miễn phí 5 phút/lần)
            </div>
            <p className="mt-1 leading-relaxed">
              Trỏ monitor HTTP(s) về{" "}
              <code className="font-mono font-semibold text-[#004C97]">
                /api/health
              </code>
              . Endpoint này tự kiểm tra cả Next.js và PostgreSQL (`SELECT 1`),
              trả về HTTP 200 khi khỏe mạnh hoặc 503 ngay khi DB gặp sự cố.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="font-bold text-slate-800">
              2. Cron Backup PostgreSQL tự động (02:00 mỗi đêm)
            </div>
            <code className="mt-1.5 block overflow-x-auto rounded bg-[#002F6C] px-2.5 py-1.5 font-mono text-[11px] text-sky-200">
              0 2 * * * /opt/tti-nhom/scripts/backup-db.sh &gt;&gt; /var/log/tti-backup.log 2&gt;&amp;1
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
