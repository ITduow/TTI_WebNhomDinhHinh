"use client";

import React from "react";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";

export function PrintToolbar({
  quoteId,
  mode,
}: {
  quoteId: string;
  mode: "quote" | "workshop";
}) {
  return (
    <div className="print:hidden sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#002F6C] px-6 py-3 text-white">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/quotes"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại Quản lý đơn
        </Link>
        <div className="inline-flex rounded-lg bg-white/10 p-1 text-xs">
          <Link
            href={`/admin/quotes/${quoteId}/print?type=quote`}
            className={`rounded-md px-3 py-1 font-bold ${
              mode === "quote" ? "bg-[#0A6ED1] text-white" : "text-slate-300"
            }`}
          >
            Báo Giá Chính Thức (PDF)
          </Link>
          <Link
            href={`/admin/quotes/${quoteId}/print?type=workshop`}
            className={`rounded-md px-3 py-1 font-bold ${
              mode === "workshop" ? "bg-[#0A6ED1] text-white" : "text-slate-300"
            }`}
          >
            Lệnh Cắt Xưởng (1D)
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-lg bg-[#0A6ED1] px-4 py-2 text-xs font-bold text-white hover:bg-[#0369A1] cursor-pointer"
      >
        <Printer className="h-4 w-4" />
        In / Lưu PDF (A4)
      </button>
    </div>
  );
}
