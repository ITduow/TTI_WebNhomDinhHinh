"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  Copy,
  CopyPlus,
  Check,
  Send,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  Phone,
  Wrench,
  Scissors,
  Ruler,
  Layers,
  Weight,
  MessageSquare,
  FileSpreadsheet,
  Printer,
  Sparkles,
  History,
  RotateCcw,
} from "lucide-react";
import {
  useCuttingListStore,
  summarizeCuttingList,
  buildZaloQuoteText,
} from "@/store/cutting-list-store";
import { useToastStore } from "@/store/toast-store";
import { COMPANY_INFO } from "@/lib/constants";
import { calculateCutMetrics, formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExcelPasteModal } from "@/components/cutting-list/ExcelPasteModal";
import { VisualCutPlan } from "@/components/cutting-list/VisualCutPlan";

export interface ProfileOption {
  id: string;
  sku: string;
  name: string;
  series: string;
  slotWidthMm: number;
  weightPerMeterKg: number;
  standardLengthM: number;
}

export interface AccessoryOption {
  id: string;
  sku: string;
  name: string;
  unit: string;
  category?: string;
  compatibleSeries?: string[];
  compatibleSlotWidthMm?: number | null;
}

const QUICK_POPULAR_SKUS = [
  "20x20",
  "30x30B",
  "30x60B",
  "40x40B",
  "40x80H",
  "45x45",
  "80x80H2.5",
];

export function CuttingListWorkspace({
  profileOptions,
  accessoryOptions,
}: {
  profileOptions: ProfileOption[];
  accessoryOptions: AccessoryOption[];
}) {
  const [mounted, setMounted] = useState(false);
  const [excelModalOpen, setExcelModalOpen] = useState(false);

  const items = useCuttingListStore((s) => s.items);
  const kerfMm = useCuttingListStore((s) => s.kerfMm);
  const recentQuotes = useCuttingListStore((s) => s.recentQuotes);
  const setKerfMm = useCuttingListStore((s) => s.setKerfMm);
  const addProfileCut = useCuttingListStore((s) => s.addProfileCut);
  const addProfileCutsBulk = useCuttingListStore((s) => s.addProfileCutsBulk);
  const addAccessoryItem = useCuttingListStore((s) => s.addAccessoryItem);
  const updateItem = useCuttingListStore((s) => s.updateItem);
  const removeItem = useCuttingListStore((s) => s.removeItem);
  const clearAll = useCuttingListStore((s) => s.clearAll);
  const saveRecentQuote = useCuttingListStore((s) => s.saveRecentQuote);
  const loadItemsFromSnapshot = useCuttingListStore(
    (s) => s.loadItemsFromSnapshot
  );
  const pushToast = useToastStore((s) => s.push);

  const [selectedAccSku, setSelectedAccSku] = useState(
    accessoryOptions[0]?.sku || ""
  );
  const [selectedAccQty, setSelectedAccQty] = useState(20);

  // Customer quote form
  const [customerName, setCustomerName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");
  const [websiteHp, setWebsiteHp] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [copiedZalo, setCopiedZalo] = useState(false);
  const [showZaloPreview, setShowZaloPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<{
    quoteCode: string;
    totalMeters: number;
    estimatedWeightKg: number;
  } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const profileRows = useMemo(
    () => items.filter((i) => i.itemType === "PROFILE"),
    [items]
  );
  const accessoryRows = useMemo(
    () => items.filter((i) => i.itemType === "ACCESSORY"),
    [items]
  );

  // Smart Accessory Bundle suggestions based on active profile series/slots in cutting list
  const smartRecommendedAccessories = useMemo(() => {
    if (profileRows.length === 0) return [];
    const activeSeries = new Set<string>();
    const activeSlots = new Set<number>();

    for (const row of profileRows) {
      const p = profileOptions.find((o) => o.sku === row.sku);
      if (p?.series) activeSeries.add(p.series);
      if (p?.slotWidthMm) activeSlots.add(p.slotWidthMm);
    }

    const existingAccSkus = new Set(
      accessoryRows.map((a) => a.sku.toLowerCase())
    );

    return accessoryOptions
      .filter((acc) => {
        if (existingAccSkus.has(acc.sku.toLowerCase())) return false;
        const seriesHit = acc.compatibleSeries?.some((s) =>
          activeSeries.has(s)
        );
        const slotHit =
          acc.compatibleSlotWidthMm &&
          activeSlots.has(acc.compatibleSlotWidthMm);
        return Boolean(seriesHit || slotHit);
      })
      .slice(0, 6);
  }, [profileRows, accessoryRows, profileOptions, accessoryOptions]);

  if (!mounted) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
        Đang khởi tạo công cụ bảng cắt nhôm định hình...
      </div>
    );
  }

  const summary = summarizeCuttingList(items, kerfMm);

  const handleAddProfileSku = (skuToPick?: string, lengthMm = 1000, qty = 4) => {
    const target =
      (skuToPick && profileOptions.find((p) => p.sku === skuToPick)) ||
      profileOptions.find((p) => p.sku === "30x30B") ||
      profileOptions[0];

    if (target) {
      addProfileCut({
        sku: target.sku,
        name: target.name,
        series: target.series,
        slotWidthMm: target.slotWidthMm,
        weightPerMeterKg: target.weightPerMeterKg,
        standardLengthM: target.standardLengthM,
        cutLengthMm: lengthMm,
        quantity: qty,
        machiningNote: "",
        openDrawerOnAdd: false,
      });
    } else {
      addProfileCut({
        sku: skuToPick || "30x30B",
        name: `Nhôm Định Hình ${skuToPick || "30x30B"}`,
        weightPerMeterKg: 0.8,
        standardLengthM: 6,
        cutLengthMm: lengthMm,
        quantity: qty,
        openDrawerOnAdd: false,
      });
    }
  };

  const handleDuplicateProfileRow = (row: (typeof profileRows)[number]) => {
    addProfileCut({
      sku: row.sku,
      name: row.name,
      series: row.series,
      slotWidthMm: row.slotWidthMm ?? undefined,
      weightPerMeterKg: row.weightPerMeterKg,
      standardLengthM: row.standardLengthM,
      cutLengthMm: Math.max(100, row.cutLengthMm - 100),
      quantity: row.quantity,
      machiningNote: row.machiningNote,
      openDrawerOnAdd: false,
    });
  };

  const handleAddAccessoryRow = () => {
    const acc = accessoryOptions.find((a) => a.sku === selectedAccSku);
    if (!acc) return;
    addAccessoryItem({
      sku: acc.sku,
      name: acc.name,
      unit: acc.unit,
      quantity: Math.max(1, selectedAccQty),
      openDrawerOnAdd: false,
    });
  };

  const handleAddSmartBundle = () => {
    const suggestedQty = Math.max(20, summary.totalProfilePieces * 2);
    for (const acc of smartRecommendedAccessories.slice(0, 3)) {
      addAccessoryItem({
        sku: acc.sku,
        name: acc.name,
        unit: acc.unit,
        quantity: acc.unit === "Mét" ? Math.ceil(summary.totalMeters) : suggestedQty,
        openDrawerOnAdd: false,
      });
    }
    pushToast({
      variant: "success",
      title: "Đã thêm bộ phụ kiện đồng bộ",
      description: `Đã tự động thêm ${Math.min(3, smartRecommendedAccessories.length)} phụ kiện tương thích vào bảng báo giá.`,
    });
  };

  const handleProfileSkuChange = (rowId: string, newSku: string) => {
    const found = profileOptions.find((p) => p.sku === newSku);
    if (found) {
      updateItem(rowId, {
        sku: found.sku,
        name: found.name,
        series: found.series,
        slotWidthMm: found.slotWidthMm,
        weightPerMeterKg: found.weightPerMeterKg,
        standardLengthM: found.standardLengthM,
      });
    } else {
      updateItem(rowId, { sku: newSku });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "quotes");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể tải tệp đính kèm.");
        return;
      }
      setAttachmentUrl(data.url);
      setAttachmentName(data.fileName || file.name);
    } catch {
      setError("Lỗi tải file lên máy chủ.");
    } finally {
      setUploadingFile(false);
    }
  };

  const zaloPreviewText = buildZaloQuoteText(
    items,
    { name: customerName, company: companyName, phone, note },
    kerfMm
  );

  const handleCopyZalo = async () => {
    await navigator.clipboard.writeText(zaloPreviewText);
    setCopiedZalo(true);
    pushToast({
      variant: "success",
      title: "Đã copy danh sách cắt!",
      description: "Dán ngay vào Zalo Mrs. Châu (0879 176 529) hoặc Mrs. Trầm.",
    });
    setTimeout(() => setCopiedZalo(false), 3000);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0 && !attachmentUrl && !note.trim()) {
      setError(
        "Vui lòng nhập ít nhất 1 quy cách cắt nhôm hoặc đính kèm file bản vẽ."
      );
      return;
    }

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
          shippingAddress,
          note,
          website_hp: websiteHp,
          attachmentUrl,
          items: items.map((item) => ({
            itemType: item.itemType,
            profileSku: item.sku,
            profileName: item.name,
            cutLengthMm: item.itemType === "PROFILE" ? item.cutLengthMm : 0,
            quantity: item.quantity,
            unit: item.unit,
            machiningNote: item.machiningNote,
            weightPerMeterKg: item.weightPerMeterKg,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể gửi yêu cầu báo giá.");
        return;
      }

      if (items.length > 0) {
        saveRecentQuote({
          quoteCode: data.data.quoteCode,
          createdAt: new Date().toISOString(),
          totalMeters: data.data.totalMeters,
          estimatedWeightKg: data.data.estimatedWeightKg,
          itemCount: items.length,
          items: [...items],
        });
      }

      setSubmittedQuote({
        quoteCode: data.data.quoteCode,
        totalMeters: data.data.totalMeters,
        estimatedWeightKg: data.data.estimatedWeightKg,
      });
      clearAll();
    } catch {
      setError(
        "Lỗi kết nối máy chủ. Vui lòng thử copy danh sách gửi qua Zalo."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuote) {
    return (
      <div className="rounded-2xl border-2 border-emerald-500 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          Gửi Bảng Cắt Báo Giá Thành Công!
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          Mã yêu cầu của quý khách:{" "}
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono font-extrabold text-[#004C97]">
            {submittedQuote.quoteCode}
          </span>
        </p>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">
          Hệ thống đã lưu danh sách cắt (
          <strong>{formatNumber(submittedQuote.totalMeters, 2)} m</strong> •{" "}
          <strong>
            ~{formatNumber(submittedQuote.estimatedWeightKg, 2)} kg
          </strong>
          ) và gửi email trực tiếp tới phòng kinh doanh{" "}
          <strong>{COMPANY_INFO.name}</strong> ({COMPANY_INFO.quoteEmail}).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            type="button"
            variant="primary"
            onClick={() => setSubmittedQuote(null)}
          >
            Lập bảng cắt mới
          </Button>
          <a
            href={COMPANY_INFO.hotlines[0].zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#004C97] to-[#0A6ED1] px-4 text-sm font-bold text-white"
          >
            <Phone className="h-4 w-4" />
            Nhắn Zalo Mrs. Châu ({COMPANY_INFO.hotlines[0].phone})
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Print-Only Formal Header (Visible only when exporting PDF / Printing) */}
      <div className="hidden print:block border-b-2 border-[#004C97] pb-4 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-lg font-extrabold text-[#004C97]">
              {COMPANY_INFO.name}
            </div>
            <div className="text-xs text-slate-600">
              MST: {COMPANY_INFO.taxCode} • {COMPANY_INFO.address}
            </div>
            <div className="text-xs text-slate-600">
              Hotline/Zalo: {COMPANY_INFO.hotlines[0].phone} ({COMPANY_INFO.hotlines[0].label}) |{" "}
              {COMPANY_INFO.hotlines[1].phone} ({COMPANY_INFO.hotlines[1].label}) •{" "}
              {COMPANY_INFO.quoteEmail}
            </div>
          </div>
          <div className="text-right">
            <div className="text-base font-extrabold uppercase text-slate-900">
              BẢNG QUY CÁCH CẮT NHÔM ĐỊNH HÌNH
            </div>
            <div className="font-mono text-xs text-slate-500">
              Ngày lập: {new Date().toLocaleDateString("vi-VN")} • Mạch cắt: {kerfMm}mm
            </div>
          </div>
        </div>
      </div>

      {/* KPI Live Metric Cards — 2-col compact on Mobile, 4-col on Desktop */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#004C97] bg-white p-3 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Tổng mét dài
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E6F0FA] text-[#004C97] sm:h-8 sm:w-8">
              <Ruler className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-[#004C97] tabular-nums sm:mt-2 sm:text-2xl">
            {formatNumber(summary.totalMeters, 2)}{" "}
            <span className="text-xs font-semibold text-slate-400 sm:text-sm">m</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 sm:mt-1 sm:text-xs">
            {summary.totalProfilePieces} đoạn ({profileRows.length} dòng)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-slate-800 bg-white p-3 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Cây nguyên 6m
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 sm:h-8 sm:w-8">
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-slate-900 tabular-nums sm:mt-2 sm:text-2xl">
            {summary.totalEstimatedBars6m}{" "}
            <span className="text-xs font-semibold text-slate-400 sm:text-sm">cây</span>
          </div>
          <div className="mt-0.5 text-[10.5px] font-semibold text-[#004C97] sm:mt-1 sm:text-[11px]">
            Mạch cắt {kerfMm}mm (1D FFD)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-[#0A6ED1] bg-white p-3 shadow-2xs sm:p-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-[11px]">
              Trọng lượng
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#0A6ED1] sm:h-8 sm:w-8">
              <Weight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <div className="mt-1.5 font-mono text-xl font-extrabold text-[#0A6ED1] tabular-nums sm:mt-2 sm:text-2xl">
            ~{formatNumber(summary.totalWeightKg, 2)}{" "}
            <span className="text-xs font-semibold text-slate-400 sm:text-sm">kg</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 sm:mt-1 sm:text-xs">
            Hợp kim 6063-T5
          </div>
        </div>

        <div className="print:hidden flex flex-col justify-between rounded-xl border border-[#BFDBFE] bg-[#E6F0FA]/70 p-3 shadow-2xs sm:p-4">
          <div className="text-[11px] font-bold text-[#004C97] sm:text-xs">
            Xuất nhanh bảng cắt
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:mt-2.5 sm:grid-cols-2 sm:gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={items.length === 0}
              onClick={handleCopyZalo}
              className="h-8 px-2 text-[11px] sm:h-9"
            >
              {copiedZalo ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  Đã copy
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Zalo
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={items.length === 0}
              onClick={handlePrintPdf}
              className="h-8 px-2 text-[11px] sm:h-9"
            >
              <Printer className="h-3.5 w-3.5" />
              In / PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Reorder History Bar (for repeat B2B buyers) */}
      {recentQuotes.length > 0 && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-700">
              <History className="h-4 w-4 text-[#004C97]" />
              Đơn gần đây trên máy này:
            </span>
            {recentQuotes.slice(0, 3).map((rq) => (
              <button
                key={rq.quoteCode}
                type="button"
                onClick={() => {
                  loadItemsFromSnapshot(rq.items);
                  pushToast({
                    variant: "success",
                    title: `Đã nạp lại bảng cắt từ đơn ${rq.quoteCode}`,
                    description: `${rq.itemCount} quy cách (${formatNumber(rq.totalMeters, 2)} m)`,
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-bold text-[#004C97] transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {rq.quoteCode} ({formatNumber(rq.totalMeters, 1)}m)
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section 1: Mini-Excel Aluminum Cutting Sheet */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200 bg-[#002F6C] px-4 py-3 text-white sm:px-5 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0A6ED1] font-mono text-xs font-bold">
              1
            </span>
            <h2 className="text-sm font-bold tracking-wide">
              Bảng Quy Cách Cắt Nhôm (Mini-Excel)
            </h2>
          </div>

          <div className="print:hidden flex w-full items-center gap-1.5 sm:w-auto sm:gap-2">
            <button
              type="button"
              onClick={() => setExcelModalOpen(true)}
              className="inline-flex h-8.5 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-sky-400/40 bg-[#004C97]/60 px-2.5 text-xs font-bold text-sky-100 transition-colors hover:bg-[#004C97] cursor-pointer sm:flex-none sm:px-3"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
              <span>Dán Excel</span>
            </button>
            <Button
              type="button"
              variant="cta"
              size="sm"
              onClick={() => handleAddProfileSku()}
              className="flex-1 whitespace-nowrap px-2.5 sm:flex-none sm:px-3"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Thêm dòng</span>
            </Button>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Xóa toàn bộ danh sách cắt hiện tại?")) {
                    clearAll();
                  }
                }}
                className="inline-flex h-8.5 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white/25 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                title="Xóa toàn bộ danh sách cắt"
              >
                <Trash2 className="h-3.5 w-3.5 sm:mr-1" />
                <span className="hidden sm:inline">Xóa hết</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick-Add Popular SKU Chips */}
        <div className="print:hidden flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Thêm nhanh mã phổ biến:
          </span>
          {QUICK_POPULAR_SKUS.map((sku) => (
            <button
              key={sku}
              type="button"
              onClick={() => handleAddProfileSku(sku, 1000, 4)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#004C97] shadow-2xs transition-colors hover:border-[#004C97] hover:bg-[#E6F0FA] cursor-pointer"
            >
              <Plus className="h-3 w-3 text-[#0A6ED1]" />
              {sku}
            </button>
          ))}
        </div>

        {/* Mobile Card Mode (< 768px) for Procurement Phones */}
        <div className="divide-y divide-slate-200 p-3.5 md:hidden print:hidden">
          {profileRows.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              Chưa có dòng cắt nhôm nào. Bấm mã nhôm ở trên hoặc &ldquo;Dán từ
              Excel&rdquo; để bắt đầu.
            </div>
          ) : (
            profileRows.map((row, idx) => {
              const m = calculateCutMetrics(
                row.cutLengthMm,
                row.quantity,
                row.weightPerMeterKg,
                row.standardLengthM
              );
              return (
                <div key={row.id} className="space-y-2.5 py-3.5 first:pt-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      #{idx + 1}
                    </span>
                    <select
                      value={row.sku}
                      onChange={(e) =>
                        handleProfileSkuChange(row.id, e.target.value)
                      }
                      className="h-10 min-w-0 flex-1 truncate rounded-lg border border-slate-300 bg-white px-2 font-mono text-sm font-bold text-[#004C97]"
                    >
                      {profileOptions.map((opt) => (
                        <option key={opt.id} value={opt.sku}>
                          {opt.sku} • {formatNumber(opt.weightPerMeterKg, 2)} kg/m
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDuplicateProfileRow(row)}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-[#E6F0FA] hover:text-[#004C97]"
                      aria-label="Nhân bản dòng"
                    >
                      <CopyPlus className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(row.id)}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Xóa dòng"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Chiều dài (mm)
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={50}
                        max={6000}
                        value={row.cutLengthMm}
                        onChange={(e) =>
                          updateItem(row.id, {
                            cutLengthMm: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="mt-1 h-10.5 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-base font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500">
                        Số lượng (đoạn)
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        value={row.quantity}
                        onChange={(e) =>
                          updateItem(row.id, {
                            quantity: Math.max(
                              1,
                              Math.floor(Number(e.target.value) || 1)
                            ),
                          })
                        }
                        className="mt-1 h-10.5 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-base font-bold"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    value={row.machiningNote}
                    onChange={(e) =>
                      updateItem(row.id, { machiningNote: e.target.value })
                    }
                    placeholder="Ghi chú gia công (khoan lỗ, taro M8...)"
                    className="h-10.5 w-full rounded-lg border border-slate-300 px-2.5 text-base"
                  />

                  <div className="flex items-center justify-between rounded-lg bg-[#F4F7FB] px-3 py-2 font-mono text-xs">
                    <span className="font-bold text-[#004C97]">
                      {formatNumber(m.totalMeters, 2)} m
                    </span>
                    <span className="font-semibold text-slate-700">
                      ~{formatNumber(m.estimatedWeightKg, 2)} kg
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop & Print Spreadsheet Table */}
        <div className="hidden overflow-x-auto md:block print:block">
          <table className="w-full min-w-[840px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-10 px-3 py-3 text-center">#</th>
                <th className="w-52 px-3 py-3">Mã nhôm (SKU)</th>
                <th className="w-36 px-3 py-3">Chiều dài cắt</th>
                <th className="w-28 px-3 py-3">Số lượng</th>
                <th className="w-28 px-3 py-3 text-right">Tổng mét</th>
                <th className="w-28 px-3 py-3 text-right">Trọng lượng</th>
                <th className="px-3 py-3">Gia công (Khoan / Taro / Ghi chú)</th>
                <th className="print:hidden w-20 px-3 py-3 text-center">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profileRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                      <Scissors className="h-6 w-6" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-slate-800">
                      Chưa có quy cách cắt nhôm nào trong bảng
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Bấm các mã phổ biến ở trên, bấm{" "}
                      <button
                        type="button"
                        onClick={() => setExcelModalOpen(true)}
                        className="font-bold text-[#004C97] underline cursor-pointer"
                      >
                        Dán từ Excel
                      </button>{" "}
                      hoặc bấm <strong>+ Thêm dòng cắt</strong> để bắt đầu.
                    </p>
                  </td>
                </tr>
              ) : (
                profileRows.map((row, index) => {
                  const m = calculateCutMetrics(
                    row.cutLengthMm,
                    row.quantity,
                    row.weightPerMeterKg,
                    row.standardLengthM
                  );
                  return (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-[#E6F0FA]/35"
                    >
                      <td className="px-3 py-2.5 text-center font-mono text-xs font-semibold text-slate-400">
                        {index + 1}
                      </td>
                      <td className="px-3 py-2.5">
                        <select
                          value={row.sku}
                          onChange={(e) =>
                            handleProfileSkuChange(row.id, e.target.value)
                          }
                          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 font-mono text-xs font-bold text-[#004C97] shadow-2xs focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
                        >
                          {profileOptions.map((opt) => (
                            <option key={opt.id} value={opt.sku}>
                              {opt.sku} • {formatNumber(opt.weightPerMeterKg, 2)}{" "}
                              kg/m
                            </option>
                          ))}
                          {!profileOptions.some((o) => o.sku === row.sku) && (
                            <option value={row.sku}>{row.sku}</option>
                          )}
                        </select>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="relative">
                          <input
                            type="number"
                            min={50}
                            max={6000}
                            step={1}
                            value={row.cutLengthMm}
                            onChange={(e) =>
                              updateItem(row.id, {
                                cutLengthMm: Math.max(
                                  0,
                                  Number(e.target.value) || 0
                                ),
                              })
                            }
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-2.5 pr-9 text-right font-mono text-xs font-bold text-slate-900 tabular-nums shadow-2xs focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
                          />
                          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-semibold text-slate-400">
                            mm
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min={1}
                          max={10000}
                          value={row.quantity}
                          onChange={(e) =>
                            updateItem(row.id, {
                              quantity: Math.max(
                                1,
                                Math.floor(Number(e.target.value) || 1)
                              ),
                            })
                          }
                          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-right font-mono text-xs font-bold text-slate-900 tabular-nums shadow-2xs focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-extrabold text-[#004C97] tabular-nums">
                        {formatNumber(m.totalMeters, 2)} m
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        {formatNumber(m.estimatedWeightKg, 2)} kg
                      </td>
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          value={row.machiningNote}
                          onChange={(e) =>
                            updateItem(row.id, { machiningNote: e.target.value })
                          }
                          placeholder="VD: Taro 2 đầu M8, khoan Ø6.5, cắt góc 45°..."
                          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-800 placeholder:text-slate-400 shadow-2xs focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
                        />
                      </td>
                      <td className="print:hidden px-3 py-2.5">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDuplicateProfileRow(row)}
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-[#E6F0FA] hover:text-[#004C97] cursor-pointer"
                            title="Nhân bản dòng để nhập chiều dài cắt khác cùng mã"
                          >
                            <CopyPlus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(row.id)}
                            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Xóa dòng"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 1D Bin Packing Cutting Stock Optimizer + Visual 6m Bar Nesting */}
        <VisualCutPlan
          plans={summary.optimization}
          kerfMm={kerfMm}
          onKerfChange={setKerfMm}
        />
      </div>

      {/* Section 2: Synchronized Accessories + Smart Bundle Recommendation */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#004C97] font-mono text-xs font-bold text-white">
              2
            </span>
            <h2 className="text-sm font-bold">
              Phụ Kiện Lắp Ráp Kèm Theo ({accessoryRows.length})
            </h2>
          </div>

          {accessoryOptions.length > 0 && (
            <div className="print:hidden flex flex-wrap items-center gap-2">
              <select
                value={selectedAccSku}
                onChange={(e) => setSelectedAccSku(e.target.value)}
                className="h-9 max-w-[280px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-2xs"
              >
                {accessoryOptions.map((a) => (
                  <option key={a.id} value={a.sku}>
                    [{a.sku}] {a.name} ({a.unit})
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                value={selectedAccQty}
                onChange={(e) =>
                  setSelectedAccQty(Math.max(1, Number(e.target.value) || 1))
                }
                className="h-9 w-16 rounded-lg border border-slate-300 bg-white px-2 text-center font-mono text-xs font-bold tabular-nums shadow-2xs"
              />
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleAddAccessoryRow}
                className="h-9"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm phụ kiện
              </Button>
            </div>
          )}
        </div>

        {/* Smart Accessory Bundle Suggestion based on Active Cutting List */}
        {smartRecommendedAccessories.length > 0 && (
          <div className="print:hidden border-b border-[#BFDBFE] bg-[#E6F0FA]/60 px-5 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#004C97]">
                <Sparkles className="h-4 w-4 text-[#0A6ED1]" />
                Gợi ý phụ kiện đồng bộ cho các mã nhôm trong bảng cắt:
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleAddSmartBundle}
                className="h-7.5 px-3 text-[11px]"
              >
                + Thêm nhanh combo 3 phụ kiện
              </Button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {smartRecommendedAccessories.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    addAccessoryItem({
                      sku: acc.sku,
                      name: acc.name,
                      unit: acc.unit,
                      quantity: 20,
                      openDrawerOnAdd: false,
                    });
                    pushToast({
                      variant: "success",
                      title: `Đã thêm ${acc.sku}`,
                      description: `${acc.name} × 20 ${acc.unit}`,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-[#004C97] hover:text-[#004C97] cursor-pointer"
                >
                  <Plus className="h-3 w-3 text-[#0A6ED1]" />
                  <span className="font-mono font-bold text-[#004C97]">
                    {acc.sku}
                  </span>
                  <span>{acc.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {accessoryRows.length === 0 ? (
          <div className="flex items-center justify-between px-5 py-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-2">
              <Wrench className="h-4 w-4 text-slate-400" />
              Chưa chọn phụ kiện kèm theo (Con trượt bi, ke góc nhôm đúc, nẹp
              rãnh, nắp bịt...).
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-2.5">Mã phụ kiện</th>
                  <th className="px-4 py-2.5">Tên phụ kiện</th>
                  <th className="w-36 px-4 py-2.5">Số lượng</th>
                  <th className="px-4 py-2.5">Ghi chú</th>
                  <th className="print:hidden w-12 px-3 py-2.5 text-center">
                    Xóa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accessoryRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-5 py-2.5 font-mono font-bold text-[#004C97]">
                      {row.sku}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {row.name}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={row.quantity}
                          onChange={(e) =>
                            updateItem(row.id, {
                              quantity: Math.max(
                                1,
                                Math.floor(Number(e.target.value) || 1)
                              ),
                            })
                          }
                          className="h-8.5 w-20 rounded-lg border border-slate-300 px-2 text-right font-mono text-xs font-bold tabular-nums"
                        />
                        <span className="font-medium text-slate-500">
                          {row.unit}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="text"
                        value={row.machiningNote}
                        onChange={(e) =>
                          updateItem(row.id, { machiningNote: e.target.value })
                        }
                        placeholder="VD: Ren M8, màu đen..."
                        className="h-8.5 w-full rounded-lg border border-slate-300 px-2.5 text-xs"
                      />
                    </td>
                    <td className="print:hidden px-3 py-2.5 text-center">
                      <button
                        type="button"
                        onClick={() => removeItem(row.id)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 3: Quote Form + Live Zalo Preview & Contact Sidebar */}
      <div className="print:hidden grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmitQuote}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0A6ED1] font-mono text-xs font-bold text-white">
              3
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Thông Tin Nhận Báo Giá Chính Thức (VAT)
              </h2>
              <p className="text-xs text-slate-500">
                Bảng cắt và bản vẽ đính kèm được gửi trực tiếp về{" "}
                <span className="font-mono font-semibold text-[#004C97]">
                  {COMPANY_INFO.quoteEmail}
                </span>
              </p>
            </div>
          </div>

          {/* Anti-spam honeypot field (invisible to real users) */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="tti-cut-hp">Website</label>
            <input
              id="tti-cut-hp"
              type="text"
              name="website_hp"
              tabIndex={-1}
              autoComplete="off"
              value={websiteHp}
              onChange={(e) => setWebsiteHp(e.target.value)}
            />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Họ tên người liên hệ <span className="text-red-600">*</span>
              </label>
              <Input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="VD: Trần Minh Khoa"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Số điện thoại / Zalo <span className="text-red-600">*</span>
              </label>
              <Input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="VD: 0909 123 456"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tên công ty / Xưởng cơ khí
              </label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="VD: Công ty TNHH Cơ Khí ABC"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email nhận file báo giá
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="purchasing@company.vn"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Địa chỉ giao hàng (KCN / Tỉnh thành)
              </label>
              <Input
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="VD: KCN Amata / KCN Long Thành / KCN VSIP Bình Dương..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Đính kèm bản vẽ CAD / File Excel bảng cắt (tùy chọn, tối đa 10MB)
              </label>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3.5 transition-colors hover:border-[#004C97]">
                <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50">
                  <Upload className="h-3.5 w-3.5 text-[#004C97]" />
                  {uploadingFile ? "Đang tải lên..." : "Chọn file từ máy"}
                  <input
                    type="file"
                    accept=".pdf,.xlsx,.xls,.csv,.dwg,.dxf,.step,.stp,.png,.jpg,.jpeg,.zip"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {attachmentName ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    <FileText className="h-4 w-4" />
                    {attachmentName}
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">
                    Hỗ trợ PDF, Excel, DWG, DXF, STEP, PNG, JPG, ZIP
                  </span>
                )}
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Ghi chú kỹ thuật / Yêu cầu giao hàng
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Yêu cầu dung sai cắt ±0.5mm, dán tem đánh số từng đoạn, xuất hóa đơn VAT..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-2xs focus:border-[#004C97] focus:outline-none focus:ring-3 focus:ring-[#004C97]/15"
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="submit"
              variant="cta"
              size="lg"
              disabled={submitting}
              className="flex-1 sm:flex-none"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Đang gửi yêu cầu..." : "Gửi Yêu Cầu Báo Giá"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={items.length === 0}
              onClick={handleCopyZalo}
            >
              {copiedZalo ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Đã copy danh sách Zalo
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy danh sách dán Zalo
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Right Sidebar: Direct Zalo Hotlines + Live Zalo Message Preview */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-900">
              Báo Giá Nhanh Qua Zalo Kinh Doanh
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Bấm <strong>Copy danh sách dán Zalo</strong> và gửi trực tiếp cho
              phụ trách kinh doanh TTI để chốt giá ngay:
            </p>

            <div className="mt-4 space-y-2.5">
              {COMPANY_INFO.hotlines.map((h) => (
                <div
                  key={h.tel}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="text-[11px] font-semibold text-slate-500">
                    {h.label} — Phụ trách B2B
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <a
                      href={`tel:${h.tel}`}
                      className="font-mono text-base font-extrabold text-[#004C97]"
                    >
                      {h.phone}
                    </a>
                    <a
                      href={h.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-[#004C97] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#003C78]"
                    >
                      Mở Zalo
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <div className="mt-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowZaloPreview((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004C97] hover:underline cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {showZaloPreview
                    ? "Ẩn nội dung tin nhắn Zalo"
                    : "Xem trước nội dung tin nhắn Zalo"}
                </button>
                {showZaloPreview && (
                  <pre className="mt-2 max-h-56 overflow-auto rounded-lg border border-slate-200 bg-[#002F6C] p-3 font-mono text-[11px] leading-relaxed text-slate-100 whitespace-pre-wrap">
                    {zaloPreviewText}
                  </pre>
                )}
              </div>
            )}

            <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-slate-500">
              <div className="font-bold text-slate-800">{COMPANY_INFO.name}</div>
              <div className="font-mono">MST: {COMPANY_INFO.taxCode}</div>
              <div>{COMPANY_INFO.address}</div>
            </div>
          </div>
        </aside>
      </div>

      {/* Bulk Excel Paste Importer Modal */}
      <ExcelPasteModal
        open={excelModalOpen}
        onClose={() => setExcelModalOpen(false)}
        profileOptions={profileOptions}
        onImport={(rows) => {
          addProfileCutsBulk(rows);
          pushToast({
            variant: "success",
            title: `Đã nhập ${rows.length} dòng từ Excel`,
            description: "Hệ thống đã tự động tính lại tối ưu phôi cây 6m.",
          });
        }}
      />
    </div>
  );
}
