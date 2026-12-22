import type { Metadata } from "next";
import Link from "next/link";
import { Scissors, Ruler, Calculator, Send } from "lucide-react";
import { getAccessoriesFiltered, getAllProfilesLight } from "@/lib/queries";
import { CuttingListWorkspace } from "@/components/cutting-list/CuttingListWorkspace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Công Cụ Nhập Bảng Cắt Nhôm Định Hình & Yêu Cầu Báo Giá B2B",
  description:
    "Lập danh sách cắt nhôm định hình trực tuyến như bảng Excel mini: tự động tính tổng mét dài, ước lượng cây nguyên 6m, trọng lượng kg và gửi báo giá nhanh qua Email/Zalo TTI Việt Nam.",
  alternates: {
    canonical: "/bang-cat-bao-gia",
  },
  openGraph: {
    title: "Công Cụ Bảng Cắt 1D & Báo Giá Nhôm Định Hình | TTI Việt Nam",
    description:
      "Dán trực tiếp bảng cắt từ Excel, tối ưu số cây nguyên 6m có tính mạch cắt lưỡi cưa và gửi yêu cầu báo giá VAT nhanh.",
    url: "/bang-cat-bao-gia",
  },
};

export default async function CuttingListPage() {
  const [profiles, accessories] = await Promise.all([
    getAllProfilesLight(),
    getAccessoriesFiltered({}),
  ]);

  return (
    <div>
      {/* Industrial Blueprint Header Banner */}
      <section className="print:hidden bg-industrial-blueprint border-b border-slate-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-8 lg:py-10">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              Bảng cắt nhôm &amp; Yêu cầu báo giá
            </span>
          </nav>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300">
                <Scissors className="h-3.5 w-3.5" />
                CÔNG CỤ B2B • KỸ SƯ &amp; THU MUA
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Lập Danh Sách Cắt Nhôm &amp; Báo Giá Tự Động
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Nhập từng quy cách cắt (mm), số lượng và ghi chú khoan/taro như
                bảng Excel. Hệ thống tự động quy đổi mét dài, cây nguyên 6m,
                trọng lượng kg và lưu sẵn trên trình duyệt.
              </p>
            </div>

            {/* 3-step micro flow */}
            <div className="grid grid-cols-3 gap-2 text-xs lg:w-[420px]">
              <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                <Ruler className="h-4 w-4 text-sky-400" />
                <div className="mt-1.5 font-bold text-white">1. Nhập quy cách</div>
                <div className="text-[11px] text-slate-300">Chọn mã &amp; dài mm</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                <Calculator className="h-4 w-4 text-sky-400" />
                <div className="mt-1.5 font-bold text-white">2. Tự tính phôi</div>
                <div className="text-[11px] text-slate-300">Mét, cây 6m &amp; kg</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                <Send className="h-4 w-4 text-sky-400" />
                <div className="mt-1.5 font-bold text-white">3. Gửi báo giá</div>
                <div className="text-[11px] text-slate-300">Email VAT / Zalo</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <CuttingListWorkspace
          profileOptions={profiles}
          accessoryOptions={accessories.map((a) => ({
            id: a.id,
            sku: a.sku,
            name: a.name,
            unit: a.unit,
            category: a.category,
            compatibleSeries: a.compatibleSeries,
            compatibleSlotWidthMm: a.compatibleSlotWidthMm,
          }))}
        />
      </div>
    </div>
  );
}
