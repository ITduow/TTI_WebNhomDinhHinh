"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Info, X, ArrowRight } from "lucide-react";
import { useToastStore } from "@/store/toast-store";

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-5 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((t) => {
        const Icon =
          t.variant === "error"
            ? AlertCircle
            : t.variant === "info"
            ? Info
            : CheckCircle2;
        const iconColor =
          t.variant === "error"
            ? "text-red-500"
            : t.variant === "info"
            ? "text-[#0A6ED1]"
            : "text-emerald-500";

        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xl ring-1 ring-slate-900/5"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-slate-900">{t.title}</div>
              {t.description && (
                <div className="mt-0.5 text-[11px] text-slate-600">
                  {t.description}
                </div>
              )}
              {t.actionLabel && t.actionHref && (
                <Link
                  href={t.actionHref}
                  onClick={() => dismiss(t.id)}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#004C97] hover:underline"
                >
                  {t.actionLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
              {t.actionLabel && t.onAction && !t.actionHref && (
                <button
                  type="button"
                  onClick={() => {
                    t.onAction?.();
                    dismiss(t.id);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#004C97] hover:underline cursor-pointer"
                >
                  {t.actionLabel}
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Đóng thông báo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
