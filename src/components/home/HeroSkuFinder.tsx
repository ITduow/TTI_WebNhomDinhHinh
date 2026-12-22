"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

const QUICK_SKUS = [
  { label: "20x20", href: "/san-pham/nhom-dinh-hinh-20x20" },
  { label: "30x30B", href: "/san-pham/nhom-dinh-hinh-30x30b" },
  { label: "30x60B", href: "/san-pham/nhom-dinh-hinh-30x60b" },
  { label: "40x40B", href: "/san-pham/nhom-dinh-hinh-40x40b" },
  { label: "40x80H", href: "/san-pham/nhom-dinh-hinh-40x80h" },
  { label: "45x45", href: "/san-pham/nhom-dinh-hinh-45x45" },
  { label: "80x80H2.5", href: "/san-pham/nhom-dinh-hinh-80x80h2-5" },
];

export function HeroSkuFinder() {
  const router = useRouter();
  const [term, setTerm] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = term.trim();
    if (!cleaned) {
      router.push("/nhom-dinh-hinh");
      return;
    }
    router.push(`/nhom-dinh-hinh?q=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="mt-7 max-w-xl">
      <form
        onSubmit={handleSubmit}
        className="flex items-stretch overflow-hidden rounded-lg border border-[#C8D7E8] bg-white shadow-[0_4px_14px_rgba(0,47,108,0.06)] transition-all focus-within:border-[#004C97] focus-within:ring-2 focus-within:ring-[#0A6ED1]/20"
      >
        <div className="flex items-center pl-3.5 text-[#004C97]/70">
          <Search className="h-4 w-4" />
        </div>
        <input
          type="text"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Tra nhanh mã (30x30B, 40x80H, rãnh 8)..."
          className="h-11 w-full min-w-0 bg-transparent px-3 text-base text-[#0F1E33] placeholder:text-[#7B8A9E] focus:outline-none sm:text-sm"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 bg-gradient-to-r from-[#004C97] to-[#002F6C] px-3.5 text-xs font-semibold text-white transition-all hover:from-[#0A6ED1] hover:to-[#004C97] sm:px-4.5"
        >
          Tra mã
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="mr-1 font-mono text-[11px] font-medium text-[#647082]">
          Phổ biến:
        </span>
        {QUICK_SKUS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-md border border-[#DCE5F0] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#002F6C] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA] hover:text-[#004C97]"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
