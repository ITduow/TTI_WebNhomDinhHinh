"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COMPANY_INFO } from "@/lib/constants";

export function QuickQuoteForm() {
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successCode, setSuccessCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          companyName,
          phone,
          email,
          note,
          website_hp: websiteHp,
          items: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi yêu cầu báo giá.");
        return;
      }
      setSuccessCode(data.data?.quoteCode || "TTI-OK");
      setCustomerName("");
      setCompanyName("");
      setPhone("");
      setEmail("");
      setNote("");
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng liên hệ Zalo 0879 176 529.");
    } finally {
      setSubmitting(false);
    }
  };

  if (successCode) {
    return (
      <div className="rounded border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">
          Đã tiếp nhận yêu cầu báo giá ({successCode})
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Bộ phận kinh doanh TTI Việt Nam đã nhận thông tin và sẽ liên hệ báo
          giá trong vòng 15–30 phút giờ hành chính.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSuccessCode(null)}
          >
            Gửi yêu cầu khác
          </Button>
          <a
            href={COMPANY_INFO.hotlines[0].zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#004C97] px-4 text-sm font-semibold text-white hover:bg-[#002F6C]"
          >
            <Phone className="h-4 w-4" />
            Chat Zalo Mrs. Châu ngay
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {/* Anti-spam honeypot field (hidden from real users) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="tti-hp-field">Website</label>
        <input
          id="tti-hp-field"
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHp}
          onChange={(e) => setWebsiteHp(e.target.value)}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Họ tên người liên hệ <span className="text-red-600">*</span>
          </label>
          <Input
            required
            placeholder="VD: Nguyễn Văn A"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Số điện thoại / Zalo <span className="text-red-600">*</span>
          </label>
          <Input
            required
            placeholder="VD: 0909 xxx xxx"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tên công ty / Xưởng cơ khí
          </label>
          <Input
            placeholder="VD: Công ty TNHH Cơ Khí..."
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Email nhận file báo giá
          </label>
          <Input
            type="email"
            placeholder="muahang@congty.vn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Mã nhôm, quy cách cắt & số lượng dự kiến
        </label>
        <textarea
          rows={3}
          required
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="VD: Cần 30x30B cắt 1200mm x 20 đoạn, 40x40B cắt 1500mm x 10 đoạn, kèm ke góc 3030 và con trượt bi rãnh 8..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/20"
        />
      </div>

      {error && (
        <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="cta"
        size="lg"
        disabled={submitting}
        className="w-full"
      >
        <Send className="h-4 w-4" />
        {submitting ? "Đang gửi yêu cầu..." : "Gửi Yêu Cầu Báo Giá Nhanh"}
      </Button>
    </form>
  );
}
