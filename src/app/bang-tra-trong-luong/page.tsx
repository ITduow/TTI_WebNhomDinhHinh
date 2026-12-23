import type { Metadata } from "next";
import Link from "next/link";
import { Scale, BookOpen, Calculator } from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";
import { getAllActiveProfilesForWeightTable } from "@/lib/queries";
import { getSiteUrl } from "@/lib/seo";
import { WeightLookupTableClient } from "@/components/catalog/WeightLookupTableClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng Tra Trọng Lượng 87 Mã Nhôm Định Hình 6063-T5 (kg/m & Cây 6m)",
  description:
    "Tra cứu nhanh trọng lượng lý thuyết (kg/m, kg/cây nguyên 6m), độ dày vách và cỡ rãnh T 6/8/10mm cho toàn bộ 87 mã Nhôm Định Hình Công Nghiệp 6063-T5 tại kho TTI Việt Nam.",
  alternates: {
    canonical: "/bang-tra-trong-luong",
  },
  openGraph: {
    title: "Bảng Tra Trọng Lượng 87 Mã Nhôm Định Hình 6063-T5 | TTI Việt Nam",
    description:
      "Công cụ tra nhanh kg/m, kg/cây 6m cho Hệ 15, 20, 30, 40, 45, 50, 60, 80, Ống D28, Góc V và Máng điện — in PDF & chuyển sang bảng cắt 1D trong 1 bấm.",
    url: "/bang-tra-trong-luong",
  },
};

export default async function WeightLookupPage() {
  const profiles = await getAllActiveProfilesForWeightTable();
  const siteUrl = getSiteUrl();

  const faqs = [
    {
      question: "Trọng lượng 1 cây nhôm định hình 30x30B và 40x40B dài 6m nặng bao nhiêu kg?",
      answer:
        "Nhôm định hình 30x30B (dày 1.8mm, hợp kim 6063-T5) nặng khoảng 0.80 kg/m → 1 cây nguyên 6m nặng ~4.80 kg. Nhôm 40x40B (dày 2.0mm) nặng khoảng 1.61 kg/m → 1 cây nguyên 6m nặng ~9.66 kg.",
    },
    {
      question: "Khối lượng riêng của nhôm định hình 6063-T5 là bao nhiêu?",
      answer:
        "Hợp kim nhôm công nghiệp 6063-T5 có khối lượng riêng tiêu chuẩn 2.70 g/cm³ (2.700 kg/m³). Công thức quy đổi nhanh: Trọng lượng 1m (kg/m) = Diện tích mặt cắt ngang (mm²) × 0.0027.",
    },
    {
      question: "Trọng lượng thực tế khi giao hàng có sai số so với bảng tra không?",
      answer:
        "Theo tiêu chuẩn ép đùn nhôm định hình công nghiệp (GB/T 5237 / ASTM B221), độ dày vách có dung sai ±0.10–0.15mm nên trọng lượng thực tế cân tại kho có thể chênh ±3% – ±5% so với khối lượng lý thuyết.",
    },
  ];

  const datasetJsonLd = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "Bảng tra trọng lượng 87 mã Nhôm Định Hình Công Nghiệp 6063-T5",
    description:
      "Dữ liệu kỹ thuật trọng lượng lý thuyết (kg/m và kg/cây 6m), độ dày thành và kích thước rãnh T cho 87 mã nhôm định hình Hệ 15–80 tại TTI Việt Nam.",
    url: `${siteUrl}/bang-tra-trong-luong`,
    creator: {
      "@type": "Organization",
      name: COMPANY_INFO.name,
      url: siteUrl,
    },
    keywords: [
      "bảng tra trọng lượng nhôm định hình",
      "trọng lượng nhôm 6063-T5",
      "kg/m nhôm 30x30 40x40 40x80 45x45 80x80",
    ],
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bảng tra trọng lượng nhôm 6063-T5",
        item: `${siteUrl}/bang-tra-trong-luong`,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero Header */}
      <section className="bg-industrial-blueprint border-b border-slate-800 text-white print:bg-white print:text-black">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <nav className="mb-3 flex items-center gap-2 text-xs text-slate-300 print:hidden">
            <Link href="/" className="hover:text-white">
              Trang chủ
            </Link>
            <span className="text-slate-500">/</span>
            <span className="font-semibold text-sky-300">
              Bảng tra trọng lượng 6063-T5
            </span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-300 print:text-[#004C97]">
                <Scale className="h-3.5 w-3.5" />
                TÀI LIỆU TRA CỨU KỸ THUẬT CƠ KHÍ • 6063-T5
              </div>
              <h1 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl print:text-black">
                Bảng Tra Trọng Lượng {profiles.length} Mã Nhôm Định Hình 6063-T5
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-slate-300 print:text-slate-600">
                Tra cứu nhanh khối lượng lý thuyết theo mét dài (kg/m), trọng lượng
                cây nguyên 6m, độ dày vách và cỡ rãnh T cho toàn bộ Hệ 15–80, Ống
                D28, Góc V và Máng điện tại kho TTI Việt Nam.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 print:hidden">
              <Link
                href="/kien-thuc"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 text-xs font-bold text-white hover:bg-white/20"
              >
                <BookOpen className="h-4 w-4" />
                Kiến thức kỹ thuật
              </Link>
              <Link
                href="/bang-cat-bao-gia"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0A6ED1] px-4 text-xs font-bold text-white shadow-sm hover:bg-[#0369A1]"
              >
                <Calculator className="h-4 w-4" />
                Mở bảng cắt 1D
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-7 space-y-8">
        {/* Formula Highlight Strip */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#004C97]">
              Khối lượng riêng 6063-T5
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#002F6C]">
              2.70 g/cm³
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Công thức: <code>kg/m = S (mm²) × 0.0027</code>
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#004C97]">
              Chiều dài cây nguyên kho TTI
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#002F6C]">
              6.000 mm (6 mét)
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Cắt lẻ CNC ±0.5mm, mạch cắt lưỡi cưa 5mm
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#004C97]">
              Dung sai ép đùn tiêu chuẩn
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-[#002F6C]">
              ±3% – ±5%
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Theo tiêu chuẩn GB/T 5237 &amp; ASTM B221
            </p>
          </div>
        </div>

        <WeightLookupTableClient profiles={profiles} />

        {/* FAQ Section */}
        <section className="border-t border-[#DCE5F0] pt-8 print:hidden">
          <h2 className="text-lg font-extrabold text-[#002F6C]">
            Câu hỏi thường gặp về trọng lượng nhôm định hình
          </h2>
          <div className="mt-4 space-y-2.5">
            {faqs.map((faq, idx) => (
              <details
                key={idx}
                open={idx === 0}
                className="rounded-xl border border-[#DCE5F0] bg-[#F8FAFD] px-4 py-3"
              >
                <summary className="cursor-pointer text-sm font-bold text-[#002F6C]">
                  {faq.question}
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
