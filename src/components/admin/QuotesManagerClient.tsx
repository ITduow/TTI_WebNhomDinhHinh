"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Download,
  FileText,
  Phone,
  Mail,
  MapPin,
  Trash2,
  Eye,
  X,
  Search,
  Table as TableIcon,
  Kanban,
  Printer,
  Copy,
  Check,
  Calculator,
  Scissors,
  Save,
  Send,
  Plus,
  Wrench,
  Layers,
} from "lucide-react";
import { COMPANY_INFO, QUOTE_STATUS_LABELS } from "@/lib/constants";
import { calculateCutMetrics, formatNumber } from "@/lib/utils";
import { optimizeCuttingStock } from "@/lib/cut-optimizer";
import { VisualCutPlan } from "@/components/cutting-list/VisualCutPlan";
import { Button } from "@/components/ui/button";

export interface AdminQuoteItem {
  id: string;
  itemType: string;
  profileSku: string;
  profileName: string | null;
  cutLengthMm: number;
  quantity: number;
  unit: string;
  machiningNote: string | null;
  totalMeters: number;
  estimatedWeightKg: number;
  pricingMode: string;
  unitPriceVnd: number;
  machiningFeeVnd: number;
  lineTotalVnd: number;
}

export interface AdminQuoteRecord {
  id: string;
  quoteCode: string;
  customerName: string;
  companyName: string | null;
  phone: string;
  email: string | null;
  shippingAddress: string | null;
  note: string | null;
  internalNote: string | null;
  quotedBy: string | null;
  attachmentUrl: string | null;
  status: "NEW" | "QUOTED" | "WON" | "CANCELLED";
  totalMeters: number;
  estimatedWeightKg: number;
  vatRate: number;
  shippingFeeVnd: number;
  discountVnd: number;
  grandTotalVnd: number;
  createdAt: string;
  items: AdminQuoteItem[];
}

export interface AdminCatalogProfile {
  sku: string;
  name: string;
  series: string;
  slotWidthMm: number;
  weightPerMeterKg: number;
  standardLengthM: number;
}

export interface AdminCatalogAccessory {
  sku: string;
  name: string;
  category: string;
  unit: string;
}

const STATUS_OPTIONS: AdminQuoteRecord["status"][] = [
  "NEW",
  "QUOTED",
  "WON",
  "CANCELLED",
];

function computeItemLineTotal(item: AdminQuoteItem): number {
  const baseQty =
    item.itemType === "ACCESSORY" || item.pricingMode === "PER_UNIT"
      ? item.quantity
      : item.pricingMode === "PER_KG"
      ? item.estimatedWeightKg
      : item.totalMeters;
  return Math.round(baseQty * (item.unitPriceVnd || 0)) + (item.machiningFeeVnd || 0);
}

function summarizeQuoteItems(items: AdminQuoteItem[]) {
  const totalMeters = Number(
    items.reduce((s, it) => s + (it.totalMeters || 0), 0).toFixed(3)
  );
  const estimatedWeightKg = Number(
    items.reduce((s, it) => s + (it.estimatedWeightKg || 0), 0).toFixed(2)
  );
  return { totalMeters, estimatedWeightKg };
}

function serializeItemsForApi(items: AdminQuoteItem[]) {
  return items.map((it) => ({
    id: it.id.startsWith("new-") ? undefined : it.id,
    itemType: it.itemType === "ACCESSORY" ? "ACCESSORY" : "PROFILE",
    profileSku: it.profileSku,
    profileName: it.profileName,
    cutLengthMm: it.cutLengthMm || 0,
    quantity: Math.max(1, it.quantity || 1),
    unit: it.unit || (it.itemType === "ACCESSORY" ? "Cái" : "Đoạn"),
    machiningNote: it.machiningNote,
    totalMeters: it.totalMeters || 0,
    estimatedWeightKg: it.estimatedWeightKg || 0,
    pricingMode: it.pricingMode || (it.itemType === "ACCESSORY" ? "PER_UNIT" : "PER_METER"),
    unitPriceVnd: it.unitPriceVnd || 0,
    machiningFeeVnd: it.machiningFeeVnd || 0,
    lineTotalVnd: computeItemLineTotal(it),
  }));
}

export function QuotesManagerClient({
  initialQuotes,
  catalogProfiles = [],
  catalogAccessories = [],
}: {
  initialQuotes: AdminQuoteRecord[];
  catalogProfiles?: AdminCatalogProfile[];
  catalogAccessories?: AdminCatalogAccessory[];
}) {
  const [quotes, setQuotes] = useState<AdminQuoteRecord[]>(initialQuotes);
  const [viewMode, setViewMode] = useState<"table" | "kanban">("table");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQ, setSearchQ] = useState("");
  const [selectedQuote, setSelectedQuote] = useState<AdminQuoteRecord | null>(
    null
  );
  const [modalTab, setModalTab] = useState<"pricing" | "workshop">("pricing");
  const kerfMm = 5;
  const [savingQuote, setSavingQuote] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedReply, setCopiedReply] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [emailPanelOpen, setEmailPanelOpen] = useState(false);
  const [emailRecipient, setEmailRecipient] = useState("");
  const [emailCustomMessage, setEmailCustomMessage] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Inline Add Item Composer state (for Quick Quotes or adding extra lines)
  const [addItemMode, setAddItemMode] = useState<"PROFILE" | "ACCESSORY">("PROFILE");
  const [profileFilterText, setProfileFilterText] = useState("");
  const [draftProfileSku, setDraftProfileSku] = useState(
    () =>
      catalogProfiles.find((p) => p.sku === "30x30B")?.sku ||
      catalogProfiles[0]?.sku ||
      "30x30B"
  );
  const [draftCutLengthMm, setDraftCutLengthMm] = useState(6000);
  const [draftProfileQty, setDraftProfileQty] = useState(1);
  const [draftProfilePrice, setDraftProfilePrice] = useState(0);
  const [draftMachiningNote, setDraftMachiningNote] = useState("");

  const [draftAccSku, setDraftAccSku] = useState(
    () => catalogAccessories[0]?.sku || "__CUSTOM__"
  );
  const [draftCustomName, setDraftCustomName] = useState("");
  const [draftCustomUnit, setDraftCustomUnit] = useState("Cái");
  const [draftAccQty, setDraftAccQty] = useState(10);
  const [draftAccPrice, setDraftAccPrice] = useState(0);

  const profileCatalogMap = useMemo(
    () => new Map(catalogProfiles.map((p) => [p.sku.toLowerCase(), p])),
    [catalogProfiles]
  );

  const filteredCatalogProfiles = useMemo(() => {
    const q = profileFilterText.trim().toLowerCase();
    if (!q) return catalogProfiles;
    return catalogProfiles.filter(
      (p) =>
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q)
    );
  }, [catalogProfiles, profileFilterText]);

  useEffect(() => {
    setEmailPanelOpen(false);
    setEmailFeedback(null);
  }, [selectedQuote?.id]);

  const visibleQuotes = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return quotes.filter((item) => {
      if (filterStatus !== "ALL" && item.status !== filterStatus) return false;
      if (!q) return true;
      return (
        item.quoteCode.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        (item.companyName || "").toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q)
      );
    });
  }, [quotes, filterStatus, searchQ]);

  const handleStatusChange = async (
    id: string,
    newStatus: AdminQuoteRecord["status"]
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/admin/quotes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const { data } = await res.json();
        setQuotes((prev) =>
          prev.map((q) => (q.id === id ? { ...q, status: data.status } : q))
        );
        if (selectedQuote?.id === id) {
          setSelectedQuote((prev) =>
            prev ? { ...prev, status: data.status } : null
          );
        }
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Xóa vĩnh viễn đơn báo giá ${code}?`)) return;
    const res = await fetch(`/api/admin/quotes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      if (selectedQuote?.id === id) setSelectedQuote(null);
    }
  };

  // Live Pricing Calculation for Selected Quote
  const pricingSummary = useMemo(() => {
    if (!selectedQuote) {
      return { subtotal: 0, vatAmount: 0, grandTotal: 0 };
    }
    const subtotal = selectedQuote.items.reduce(
      (sum, it) => sum + computeItemLineTotal(it),
      0
    );
    const afterDiscount = Math.max(0, subtotal - (selectedQuote.discountVnd || 0));
    const vatAmount = Math.round(
      (afterDiscount * (selectedQuote.vatRate ?? 8)) / 100
    );
    const grandTotal =
      afterDiscount + vatAmount + (selectedQuote.shippingFeeVnd || 0);
    return { subtotal, vatAmount, grandTotal };
  }, [selectedQuote]);

  const updateSelectedItem = (
    itemId: string,
    patch: Partial<AdminQuoteItem>
  ) => {
    setSelectedQuote((prev) => {
      if (!prev) return null;
      const nextItems = prev.items.map((it) => {
        if (it.id !== itemId) return it;
        const next = { ...it, ...patch };
        if (
          next.itemType === "PROFILE" &&
          (patch.cutLengthMm !== undefined || patch.quantity !== undefined)
        ) {
          const catalogEntry = profileCatalogMap.get(
            next.profileSku.toLowerCase()
          );
          const weightPerMeter =
            catalogEntry?.weightPerMeterKg ??
            (it.totalMeters > 0 ? it.estimatedWeightKg / it.totalMeters : 0);
          const metrics = calculateCutMetrics(
            Math.max(10, next.cutLengthMm || 10),
            Math.max(1, next.quantity || 1),
            weightPerMeter,
            catalogEntry?.standardLengthM ?? 6
          );
          next.totalMeters = metrics.totalMeters;
          next.estimatedWeightKg = metrics.estimatedWeightKg;
        }
        return { ...next, lineTotalVnd: computeItemLineTotal(next) };
      });
      const totals = summarizeQuoteItems(nextItems);
      return {
        ...prev,
        ...totals,
        items: nextItems,
      };
    });
  };

  const handleRemoveSelectedItem = (itemId: string) => {
    setSelectedQuote((prev) => {
      if (!prev) return null;
      const nextItems = prev.items.filter((it) => it.id !== itemId);
      const totals = summarizeQuoteItems(nextItems);
      return {
        ...prev,
        ...totals,
        items: nextItems,
      };
    });
  };

  const handleAddDraftItem = () => {
    if (!selectedQuote) return;
    const tempId = `new-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    if (addItemMode === "PROFILE") {
      const selected =
        catalogProfiles.find((p) => p.sku === draftProfileSku) ||
        filteredCatalogProfiles[0];
      if (!selected) return;

      const cutMm = Math.max(50, Math.min(12000, Number(draftCutLengthMm) || 6000));
      const qty = Math.max(1, Number(draftProfileQty) || 1);
      const unitPrice = Math.max(0, Number(draftProfilePrice) || 0);
      const metrics = calculateCutMetrics(
        cutMm,
        qty,
        selected.weightPerMeterKg,
        selected.standardLengthM || 6
      );

      const newItem: AdminQuoteItem = {
        id: tempId,
        itemType: "PROFILE",
        profileSku: selected.sku,
        profileName: selected.name,
        cutLengthMm: cutMm,
        quantity: qty,
        unit: "Đoạn",
        machiningNote: draftMachiningNote.trim() || null,
        totalMeters: metrics.totalMeters,
        estimatedWeightKg: metrics.estimatedWeightKg,
        pricingMode: "PER_METER",
        unitPriceVnd: unitPrice,
        machiningFeeVnd: 0,
        lineTotalVnd: 0,
      };
      newItem.lineTotalVnd = computeItemLineTotal(newItem);

      setSelectedQuote((prev) => {
        if (!prev) return null;
        const nextItems = [...prev.items, newItem];
        return {
          ...prev,
          ...summarizeQuoteItems(nextItems),
          items: nextItems,
        };
      });
      setDraftMachiningNote("");
      setDraftProfilePrice(0);
    } else {
      const isCustom = draftAccSku === "__CUSTOM__";
      const acc = catalogAccessories.find((a) => a.sku === draftAccSku);
      const customLabel = draftCustomName.trim();
      if (isCustom && !customLabel) return;

      const qty = Math.max(1, Number(draftAccQty) || 1);
      const unitPrice = Math.max(0, Number(draftAccPrice) || 0);
      const newItem: AdminQuoteItem = {
        id: tempId,
        itemType: "ACCESSORY",
        profileSku: isCustom ? "KHAC" : acc?.sku || "PK",
        profileName: isCustom ? customLabel : acc?.name || draftAccSku,
        cutLengthMm: 0,
        quantity: qty,
        unit: isCustom ? draftCustomUnit.trim() || "Cái" : acc?.unit || "Cái",
        machiningNote: null,
        totalMeters: 0,
        estimatedWeightKg: 0,
        pricingMode: "PER_UNIT",
        unitPriceVnd: unitPrice,
        machiningFeeVnd: 0,
        lineTotalVnd: Math.round(qty * unitPrice),
      };

      setSelectedQuote((prev) => {
        if (!prev) return null;
        const nextItems = [...prev.items, newItem];
        return {
          ...prev,
          ...summarizeQuoteItems(nextItems),
          items: nextItems,
        };
      });
      if (isCustom) setDraftCustomName("");
      setDraftAccPrice(0);
    }
  };

  const handleSavePricing = async (markQuoted = false) => {
    if (!selectedQuote) return;
    setSavingQuote(true);
    setSavedNotice(false);
    try {
      const nextStatus = markQuoted ? "QUOTED" : selectedQuote.status;
      const itemsPayload = serializeItemsForApi(selectedQuote.items);

      const res = await fetch(`/api/admin/quotes/${selectedQuote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          internalNote: selectedQuote.internalNote,
          quotedBy: selectedQuote.quotedBy || "Mrs. Châu",
          vatRate: selectedQuote.vatRate ?? 8,
          shippingFeeVnd: selectedQuote.shippingFeeVnd || 0,
          discountVnd: selectedQuote.discountVnd || 0,
          grandTotalVnd: pricingSummary.grandTotal,
          items: itemsPayload,
        }),
      });
      if (res.ok) {
        const { data } = await res.json();
        const normalized: AdminQuoteRecord = {
          ...data,
          createdAt: data.createdAt,
        };
        setQuotes((prev) =>
          prev.map((q) => (q.id === normalized.id ? normalized : q))
        );
        setSelectedQuote(normalized);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2500);
      }
    } finally {
      setSavingQuote(false);
    }
  };

  const handleOpenEmailPanel = () => {
    if (!selectedQuote) return;
    setEmailRecipient(selectedQuote.email || "");
    setEmailCustomMessage(
      "Kính gửi Quý khách bảng báo giá chi tiết nhôm định hình 6063-T5 và phụ kiện đồng bộ theo yêu cầu. Hàng sẵn kho Biên Hòa, hỗ trợ cắt máy ±0.5mm và giao nhanh tận nơi."
    );
    setEmailFeedback(null);
    setEmailPanelOpen((prev) => !prev);
  };

  const handleSendQuoteEmail = async () => {
    if (!selectedQuote) return;
    const recipient = emailRecipient.trim();
    if (!recipient) {
      setEmailFeedback({
        type: "error",
        text: "Vui lòng nhập địa chỉ email của khách hàng.",
      });
      return;
    }

    setSendingEmail(true);
    setEmailFeedback(null);
    try {
      const itemsPayload = serializeItemsForApi(selectedQuote.items);

      const res = await fetch(
        `/api/admin/quotes/${selectedQuote.id}/send-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientEmail: recipient,
            customMessage: emailCustomMessage.trim() || null,
            quotedBy: selectedQuote.quotedBy || "Mrs. Châu",
            internalNote: selectedQuote.internalNote,
            vatRate: selectedQuote.vatRate ?? 8,
            shippingFeeVnd: selectedQuote.shippingFeeVnd || 0,
            discountVnd: selectedQuote.discountVnd || 0,
            grandTotalVnd: pricingSummary.grandTotal,
            items: itemsPayload,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        setEmailFeedback({
          type: "error",
          text: json.error || "Không thể gửi email báo giá.",
        });
        return;
      }

      if (json.data) {
        const normalized: AdminQuoteRecord = {
          ...json.data,
          createdAt: json.data.createdAt,
        };
        setQuotes((prev) =>
          prev.map((q) => (q.id === normalized.id ? normalized : q))
        );
        setSelectedQuote(normalized);
      }

      setEmailFeedback({
        type: "success",
        text: `Đã gửi Bảng Báo Giá chính thức tới ${recipient} (và CC lưu tại ${COMPANY_INFO.quoteEmail}).`,
      });
    } catch {
      setEmailFeedback({
        type: "error",
        text: "Lỗi kết nối máy chủ khi gửi email báo giá.",
      });
    } finally {
      setSendingEmail(false);
    }
  };

  const handleCopyZaloReply = async () => {
    if (!selectedQuote) return;
    const lines = [
      `[BÁO GIÁ NHÔM ĐỊNH HÌNH - ${COMPANY_INFO.name}]`,
      `Mã đơn: ${selectedQuote.quoteCode}`,
      `Kính gửi: ${selectedQuote.companyName || selectedQuote.customerName}`,
      `----------------------------------------`,
    ];

    selectedQuote.items.forEach((it, idx) => {
      const total = computeItemLineTotal(it);
      const unitLabel =
        it.itemType === "ACCESSORY"
          ? it.unit
          : it.pricingMode === "PER_KG"
          ? "kg"
          : "m";
      const spec =
        it.itemType === "PROFILE"
          ? `dài ${it.cutLengthMm}mm × ${it.quantity} (${formatNumber(it.totalMeters, 2)}m)`
          : `${it.quantity} ${it.unit}`;
      lines.push(
        `${idx + 1}) ${it.profileSku} (${spec}) — ĐG: ${formatNumber(it.unitPriceVnd, 0)}đ/${unitLabel} => ${formatNumber(total, 0)} đ`
      );
    });

    lines.push(`----------------------------------------`);
    lines.push(`Tạm tính: ${formatNumber(pricingSummary.subtotal, 0)} đ`);
    if (selectedQuote.discountVnd > 0) {
      lines.push(`Chiết khấu: -${formatNumber(selectedQuote.discountVnd, 0)} đ`);
    }
    lines.push(
      `Thuế VAT (${selectedQuote.vatRate}%): ${formatNumber(pricingSummary.vatAmount, 0)} đ`
    );
    if (selectedQuote.shippingFeeVnd > 0) {
      lines.push(
        `Phí vận chuyển: ${formatNumber(selectedQuote.shippingFeeVnd, 0)} đ`
      );
    }
    lines.push(
      `=> TỔNG THANH TOÁN: ${formatNumber(pricingSummary.grandTotal, 0)} VNĐ`
    );
    lines.push(
      `Liên hệ xác nhận đơn: ${selectedQuote.quotedBy || "Mrs. Châu (0879 176 529)"}`
    );

    await navigator.clipboard.writeText(lines.join("\n"));
    setCopiedReply(true);
    setTimeout(() => setCopiedReply(false), 2500);
  };

  const workshopPlans = useMemo(() => {
    if (!selectedQuote) return [];
    const profileItems = selectedQuote.items.filter(
      (i) => i.itemType === "PROFILE"
    );
    return optimizeCuttingStock(
      profileItems.map((i) => ({
        sku: i.profileSku,
        name: i.profileName || undefined,
        cutLengthMm: i.cutLengthMm,
        quantity: i.quantity,
        weightPerMeterKg:
          i.totalMeters > 0 ? i.estimatedWeightKg / i.totalMeters : 0,
        standardLengthM: 6,
      })),
      kerfMm
    );
  }, [selectedQuote, kerfMm]);

  return (
    <div className="space-y-5">
      {/* 4-Card Interactive Pipeline Summary Strip */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STATUS_OPTIONS.map((st) => {
          const matched = quotes.filter((q) => q.status === st);
          const sumMeters = matched.reduce((s, q) => s + (q.totalMeters || 0), 0);
          const sumVnd = matched.reduce((s, q) => s + (q.grandTotalVnd || 0), 0);
          const isActive = filterStatus === st;
          const accentBar =
            st === "NEW"
              ? "bg-[#0A6ED1]"
              : st === "QUOTED"
              ? "bg-[#004C97]"
              : st === "WON"
              ? "bg-emerald-500"
              : "bg-slate-400";

          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(isActive ? "ALL" : st)}
              className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isActive
                  ? "border-[#004C97] bg-[#E6F0FA]/60 shadow-sm ring-2 ring-[#004C97]/15"
                  : "border-slate-200 bg-white shadow-2xs hover:border-[#004C97]/40 hover:shadow-sm"
              }`}
            >
              <div className={`absolute inset-x-0 top-0 h-1 ${accentBar}`} />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600">
                  {QUOTE_STATUS_LABELS[st].label}
                </span>
                <span className="font-mono text-xl font-extrabold text-slate-900 tabular-nums">
                  {matched.length}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>{formatNumber(sumMeters, 1)} m nhôm</span>
                <span className="font-bold text-[#004C97]">
                  {sumVnd > 0 ? `${formatNumber(sumVnd, 0)}₫` : "—"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Top Toolbar: Search + Status Pills + Table/Kanban Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Tìm mã đơn TTI-..., tên công ty, SĐT..."
            className="h-9.5 w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 text-xs font-medium text-slate-900 focus:border-[#004C97] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterStatus("ALL")}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              filterStatus === "ALL"
                ? "border-[#004C97] bg-[#004C97] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Tất cả ({quotes.length})
          </button>
          {STATUS_OPTIONS.map((st) => {
            const count = quotes.filter((q) => q.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  filterStatus === st
                    ? "border-[#004C97] bg-[#004C97] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {QUOTE_STATUS_LABELS[st].label} ({count})
              </button>
            );
          })}
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "table"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-white"
            }`}
          >
            <TableIcon className="h-3.5 w-3.5" />
            Bảng
          </button>
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "kanban"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-white"
            }`}
          >
            <Kanban className="h-3.5 w-3.5" />
            Kanban
          </button>
        </div>
      </div>

      {/* VIEW 1: TABLE (Mobile Cards on < md, Full Table on >= md) */}
      {viewMode === "table" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          {/* Mobile Quote Cards (< md) */}
          <div className="divide-y divide-slate-200 p-3 md:hidden">
            {visibleQuotes.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Không tìm thấy đơn báo giá phù hợp.
              </div>
            ) : (
              visibleQuotes.map((q) => (
                <div key={q.id} className="space-y-2.5 py-3.5 first:pt-1 last:pb-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-sm font-extrabold text-[#004C97]">
                        {q.quoteCode}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {new Date(q.createdAt).toLocaleString("vi-VN")}
                      </div>
                    </div>
                    <select
                      value={q.status}
                      disabled={updatingId === q.id}
                      onChange={(e) =>
                        handleStatusChange(
                          q.id,
                          e.target.value as AdminQuoteRecord["status"]
                        )
                      }
                      className={`h-8 rounded-lg border px-2 text-[11px] font-bold ${QUOTE_STATUS_LABELS[q.status].badgeClass}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {QUOTE_STATUS_LABELS[opt].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {q.customerName}
                    </div>
                    <div className="text-xs text-slate-600">
                      {q.companyName || "Khách lẻ / Xưởng"} •{" "}
                      <a
                        href={`tel:${q.phone.replace(/\s+/g, "")}`}
                        className="font-mono font-bold text-[#004C97]"
                      >
                        {q.phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-[#F4F7FB] px-3 py-2 font-mono text-xs">
                    <span className="font-bold text-[#004C97]">
                      {formatNumber(q.totalMeters, 1)}m (~{formatNumber(q.estimatedWeightKg, 1)}kg)
                    </span>
                    <span className="font-extrabold text-slate-900">
                      {q.grandTotalVnd > 0
                        ? `${formatNumber(q.grandTotalVnd, 0)}₫`
                        : "Chưa nhập giá"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setModalTab("pricing");
                        setSelectedQuote(q);
                      }}
                      className="h-9 flex-1 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Mở lập báo giá
                    </Button>
                    <button
                      type="button"
                      onClick={() => handleDelete(q.id, q.quoteCode)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Xóa đơn"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[940px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Mã đơn &amp; Thời gian</th>
                  <th className="px-4 py-3">Khách hàng / Công ty</th>
                  <th className="px-4 py-3">Liên hệ</th>
                  <th className="px-4 py-3 text-right">Khối lượng cắt</th>
                  <th className="px-4 py-3 text-right">Tổng báo giá</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleQuotes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-sm text-slate-500"
                    >
                      Không tìm thấy đơn báo giá phù hợp.
                    </td>
                  </tr>
                ) : (
                  visibleQuotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="font-mono font-extrabold text-[#004C97]">
                          {q.quoteCode}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {new Date(q.createdAt).toLocaleString("vi-VN")}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">
                          {q.customerName}
                        </div>
                        <div className="text-slate-500">
                          {q.companyName || "Khách lẻ / Xưởng"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-slate-800">
                          {q.phone}
                        </div>
                        {q.email && (
                          <div className="text-[11px] text-slate-500">
                            {q.email}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        <div className="font-bold text-[#004C97]">
                          {formatNumber(q.totalMeters, 2)} m
                        </div>
                        <div className="text-[11px] text-slate-500">
                          ~{formatNumber(q.estimatedWeightKg, 2)} kg (
                          {q.items.length} dòng)
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-extrabold text-slate-900 tabular-nums">
                        {q.grandTotalVnd > 0
                          ? `${formatNumber(q.grandTotalVnd, 0)} ₫`
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={q.status}
                          disabled={updatingId === q.id}
                          onChange={(e) =>
                            handleStatusChange(
                              q.id,
                              e.target.value as AdminQuoteRecord["status"]
                            )
                          }
                          className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                            QUOTE_STATUS_LABELS[q.status]?.badgeClass || ""
                          }`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option
                              key={st}
                              value={st}
                              className="bg-white text-slate-900"
                            >
                              {QUOTE_STATUS_LABELS[st].label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setModalTab("pricing");
                              setSelectedQuote(q);
                            }}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Tính giá / Cắt
                          </Button>
                          <a
                            href={`/api/admin/quotes/${q.id}/export`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            title="Xuất CSV"
                          >
                            <Download className="h-3.5 w-3.5" />
                            CSV
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(q.id, q.quoteCode)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            title="Xóa đơn"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: KANBAN PIPELINE (Horizontal Snap-Swipe on Mobile, 4 Cols on XL) */}
      {viewMode === "kanban" && (
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 xl:grid-cols-4">
          {STATUS_OPTIONS.map((st) => {
            const colItems = visibleQuotes.filter((q) => q.status === st);
            return (
              <div
                key={st}
                className="flex min-w-[290px] shrink-0 snap-start flex-col rounded-xl border border-slate-200 bg-slate-50/80 p-3 md:min-w-0"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <span
                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-bold ${QUOTE_STATUS_LABELS[st].badgeClass}`}
                  >
                    {QUOTE_STATUS_LABELS[st].label}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colItems.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-white/60 py-8 text-center text-[11px] text-slate-400">
                      Trống
                    </div>
                  ) : (
                    colItems.map((q) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition-colors hover:border-[#004C97]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-extrabold text-[#004C97]">
                            {q.quoteCode}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(q.createdAt).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs font-bold text-slate-900">
                          {q.customerName}
                        </div>
                        <div className="truncate text-[11px] text-slate-500">
                          {q.companyName || q.phone}
                        </div>

                        <div className="mt-2.5 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono text-[11px]">
                          <span className="font-bold text-[#004C97]">
                            {formatNumber(q.totalMeters, 1)}m
                          </span>
                          <span className="font-bold text-slate-800">
                            {q.grandTotalVnd > 0
                              ? `${formatNumber(q.grandTotalVnd, 0)}₫`
                              : `~${formatNumber(q.estimatedWeightKg, 1)}kg`}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <select
                            value={q.status}
                            onChange={(e) =>
                              handleStatusChange(
                                q.id,
                                e.target.value as AdminQuoteRecord["status"]
                              )
                            }
                            className="h-7 rounded border border-slate-200 bg-white px-1.5 text-[11px] font-semibold"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {QUOTE_STATUS_LABELS[opt].label}
                              </option>
                            ))}
                          </select>
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              setModalTab("pricing");
                              setSelectedQuote(q);
                            }}
                            className="h-7 px-2.5 text-[11px]"
                          >
                            Mở đơn
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUOTE DETAIL MODAL: TAB 1 PRICING CALCULATOR | TAB 2 WORKSHOP CUT SHEET */}
      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-0 sm:p-5">
          <div className="flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden rounded-none border border-slate-300 bg-white shadow-2xl sm:h-auto sm:max-h-[94vh] sm:rounded-2xl">
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#002F6C] px-5 py-4 text-white">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-base font-extrabold text-sky-300">
                    {selectedQuote.quoteCode}
                  </span>
                  <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-semibold">
                    {selectedQuote.companyName || selectedQuote.customerName}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-300">
                  Gửi lúc:{" "}
                  {new Date(selectedQuote.createdAt).toLocaleString("vi-VN")} •{" "}
                  {selectedQuote.phone}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg bg-white/10 p-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setModalTab("pricing")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-bold cursor-pointer ${
                      modalTab === "pricing"
                        ? "bg-[#0A6ED1] text-white"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    Tính giá &amp; Báo giá
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab("workshop")}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-bold cursor-pointer ${
                      modalTab === "workshop"
                        ? "bg-[#0A6ED1] text-white"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <Scissors className="h-3.5 w-3.5" />
                    Lệnh cắt xưởng (1D)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedQuote(null)}
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Customer Metadata Strip */}
              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-slate-500">Khách hàng:</span>{" "}
                  <strong className="text-slate-900">
                    {selectedQuote.customerName}
                  </strong>
                  {selectedQuote.companyName && (
                    <div className="mt-0.5 text-slate-600">
                      {selectedQuote.companyName}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 font-mono font-bold text-[#004C97]">
                    <Phone className="h-3.5 w-3.5" />
                    {selectedQuote.phone}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Mail className="h-3.5 w-3.5" />
                    {selectedQuote.email || "—"}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-start gap-1.5 text-slate-700">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {selectedQuote.shippingAddress || "Chưa cung cấp"}
                    </span>
                  </div>
                  {selectedQuote.attachmentUrl && (
                    <a
                      href={selectedQuote.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#004C97] underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Tải file đính kèm
                    </a>
                  )}
                </div>
                {selectedQuote.note && (
                  <div className="sm:col-span-3 border-t border-slate-200 pt-2 text-slate-700">
                    <strong>Ghi chú khách hàng:</strong> {selectedQuote.note}
                  </div>
                )}
              </div>

              {modalTab === "pricing" ? (
                <>
                  {/* Interactive Pricing Table (Supports VNĐ/m or VNĐ/kg + Inline Edit/Delete) */}
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[880px] text-left text-xs">
                      <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-3 py-2.5">Mã SKU / Quy cách</th>
                          <th className="w-40 px-2.5 py-2.5">Dài (mm) × SL</th>
                          <th className="px-2.5 py-2.5 text-right">Khối lượng</th>
                          <th className="w-28 px-2.5 py-2.5">Tính giá theo</th>
                          <th className="w-28 px-2.5 py-2.5 text-right">
                            Đơn giá (VNĐ)
                          </th>
                          <th className="w-28 px-2.5 py-2.5 text-right">
                            Phí cắt/taro
                          </th>
                          <th className="w-28 px-3 py-2.5 text-right">
                            Thành tiền
                          </th>
                          <th className="w-10 px-2 py-2.5 text-center">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedQuote.items.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className="bg-amber-50/60 px-4 py-5 text-center text-xs text-slate-600"
                            >
                              <div className="font-bold text-[#002F6C]">
                                Đơn này gửi từ Form báo giá nhanh (chưa có dòng hàng)
                              </div>
                              <p className="mt-1 text-[11px] text-slate-500">
                                Xem phần <strong>Ghi chú khách hàng</strong> phía trên rồi dùng khung{" "}
                                <strong className="text-[#004C97]">+ Thêm dòng nhôm / phụ kiện</strong>{" "}
                                ngay bên dưới để lên bảng giá, gửi Email &amp; sinh Sơ đồ cắt 1D.
                              </p>
                            </td>
                          </tr>
                        ) : (
                          selectedQuote.items.map((item) => {
                            const isProfile = item.itemType === "PROFILE";
                            const lineTotal = computeItemLineTotal(item);
                            return (
                              <tr key={item.id} className="hover:bg-slate-50/70">
                                <td className="px-3 py-2.5">
                                  <div className="font-mono font-bold text-[#004C97]">
                                    {item.profileSku}
                                  </div>
                                  {item.profileName && (
                                    <div className="max-w-[200px] truncate text-[11px] text-slate-600">
                                      {item.profileName}
                                    </div>
                                  )}
                                  {item.machiningNote && (
                                    <div className="text-[10px] font-medium text-amber-700">
                                      GC: {item.machiningNote}
                                    </div>
                                  )}
                                </td>
                                <td className="px-2.5 py-2.5">
                                  {isProfile ? (
                                    <div className="flex items-center gap-1">
                                      <input
                                        type="number"
                                        min={50}
                                        max={12000}
                                        step={50}
                                        title="Chiều dài cắt (mm)"
                                        value={item.cutLengthMm || 6000}
                                        onChange={(e) =>
                                          updateSelectedItem(item.id, {
                                            cutLengthMm: Math.max(
                                              50,
                                              Math.min(
                                                12000,
                                                Number(e.target.value) || 50
                                              )
                                            ),
                                          })
                                        }
                                        className="h-8 w-[72px] rounded-md border border-slate-300 bg-white px-1.5 text-right font-mono text-xs font-semibold tabular-nums"
                                      />
                                      <span className="text-[10px] text-slate-400">×</span>
                                      <input
                                        type="number"
                                        min={1}
                                        max={10000}
                                        title="Số lượng đoạn"
                                        value={item.quantity || 1}
                                        onChange={(e) =>
                                          updateSelectedItem(item.id, {
                                            quantity: Math.max(
                                              1,
                                              Number(e.target.value) || 1
                                            ),
                                          })
                                        }
                                        className="h-8 w-14 rounded-md border border-slate-300 bg-white px-1.5 text-right font-mono text-xs font-bold tabular-nums"
                                      />
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="number"
                                        min={1}
                                        max={100000}
                                        title="Số lượng"
                                        value={item.quantity || 1}
                                        onChange={(e) =>
                                          updateSelectedItem(item.id, {
                                            quantity: Math.max(
                                              1,
                                              Number(e.target.value) || 1
                                            ),
                                          })
                                        }
                                        className="h-8 w-16 rounded-md border border-slate-300 bg-white px-1.5 text-right font-mono text-xs font-bold tabular-nums"
                                      />
                                      <span className="text-[11px] text-slate-500">
                                        {item.unit}
                                      </span>
                                    </div>
                                  )}
                                </td>
                                <td className="px-2.5 py-2.5 text-right font-mono tabular-nums">
                                  {isProfile ? (
                                    <>
                                      <div className="font-bold text-slate-900">
                                        {formatNumber(item.totalMeters, 2)} m
                                      </div>
                                      <div className="text-[10px] text-slate-500">
                                        {formatNumber(item.estimatedWeightKg, 2)} kg
                                      </div>
                                    </>
                                  ) : (
                                    <span className="font-bold text-slate-800">
                                      {item.quantity} {item.unit}
                                    </span>
                                  )}
                                </td>
                                <td className="px-2.5 py-2.5">
                                  {isProfile ? (
                                    <select
                                      value={item.pricingMode || "PER_METER"}
                                      onChange={(e) =>
                                        updateSelectedItem(item.id, {
                                          pricingMode: e.target.value,
                                        })
                                      }
                                      className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-[11px] font-semibold"
                                    >
                                      <option value="PER_METER">VNĐ / mét</option>
                                      <option value="PER_KG">VNĐ / kg</option>
                                      <option value="PER_UNIT">VNĐ / đoạn</option>
                                    </select>
                                  ) : (
                                    <span className="text-[11px] font-semibold text-slate-500">
                                      VNĐ / {item.unit}
                                    </span>
                                  )}
                                </td>
                                <td className="px-2.5 py-2.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step={1000}
                                    value={item.unitPriceVnd || 0}
                                    onChange={(e) =>
                                      updateSelectedItem(item.id, {
                                        unitPriceVnd: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      })
                                    }
                                    className="h-8 w-full rounded-lg border border-slate-300 px-2 text-right font-mono text-xs font-bold tabular-nums"
                                  />
                                </td>
                                <td className="px-2.5 py-2.5">
                                  <input
                                    type="number"
                                    min={0}
                                    step={5000}
                                    value={item.machiningFeeVnd || 0}
                                    onChange={(e) =>
                                      updateSelectedItem(item.id, {
                                        machiningFeeVnd: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      })
                                    }
                                    className="h-8 w-full rounded-lg border border-slate-300 px-2 text-right font-mono text-xs tabular-nums"
                                  />
                                </td>
                                <td className="px-3 py-2.5 text-right font-mono font-extrabold text-[#004C97] tabular-nums">
                                  {formatNumber(lineTotal, 0)} ₫
                                </td>
                                <td className="px-2 py-2.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSelectedItem(item.id)}
                                    title="Xóa dòng hàng này"
                                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Inline Add Profile / Accessory Composer */}
                  <div className="rounded-xl border border-[#C6DCF4] bg-[#F4F8FC] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#DCE7F5]">
                      <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#002F6C]">
                        <Plus className="h-4 w-4 text-[#004C97]" />
                        Thêm dòng nhôm / phụ kiện vào bảng báo giá
                      </div>
                      <div className="inline-flex rounded-lg border border-[#C6DCF4] bg-white p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setAddItemMode("PROFILE")}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                            addItemMode === "PROFILE"
                              ? "bg-[#004C97] text-white"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Layers className="h-3 w-3" />
                          Nhôm định hình ({catalogProfiles.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddItemMode("ACCESSORY")}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-bold cursor-pointer ${
                            addItemMode === "ACCESSORY"
                              ? "bg-[#004C97] text-white"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <Wrench className="h-3 w-3" />
                          Phụ kiện / Tự do
                        </button>
                      </div>
                    </div>

                    {addItemMode === "PROFILE" ? (
                      <div className="mt-3 space-y-2.5">
                        <div className="grid gap-2 sm:grid-cols-12">
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Lọc mã nhanh
                            </label>
                            <input
                              type="text"
                              value={profileFilterText}
                              onChange={(e) => {
                                const v = e.target.value;
                                setProfileFilterText(v);
                                const firstMatch = catalogProfiles.find(
                                  (p) =>
                                    p.sku.toLowerCase().includes(v.trim().toLowerCase()) ||
                                    p.name.toLowerCase().includes(v.trim().toLowerCase())
                                );
                                if (firstMatch) setDraftProfileSku(firstMatch.sku);
                              }}
                              placeholder="VD: 30x30..."
                              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-900 focus:border-[#004C97] focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Chọn mã nhôm 6063-T5
                            </label>
                            <select
                              value={draftProfileSku}
                              onChange={(e) => setDraftProfileSku(e.target.value)}
                              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900 focus:border-[#004C97] focus:outline-none"
                            >
                              {filteredCatalogProfiles.map((p) => (
                                <option key={p.sku} value={p.sku}>
                                  {p.sku} — Hệ {p.series} ({formatNumber(p.weightPerMeterKg, 2)} kg/m)
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Dài cắt (mm)
                            </label>
                            <input
                              type="number"
                              min={50}
                              max={12000}
                              step={50}
                              value={draftCutLengthMm}
                              onChange={(e) =>
                                setDraftCutLengthMm(
                                  Math.max(50, Number(e.target.value) || 50)
                                )
                              }
                              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-right font-mono text-xs font-bold tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-1">
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              SL
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={10000}
                              value={draftProfileQty}
                              onChange={(e) =>
                                setDraftProfileQty(
                                  Math.max(1, Number(e.target.value) || 1)
                                )
                              }
                              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-right font-mono text-xs font-bold tabular-nums"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                              Đơn giá tạm (VNĐ/m)
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={1000}
                              value={draftProfilePrice}
                              onChange={(e) =>
                                setDraftProfilePrice(
                                  Math.max(0, Number(e.target.value) || 0)
                                )
                              }
                              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-right font-mono text-xs font-bold tabular-nums"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-semibold text-slate-500">
                              Chiều dài nhanh:
                            </span>
                            {[6000, 3000, 1500, 1200, 1000].map((len) => (
                              <button
                                key={len}
                                type="button"
                                onClick={() => setDraftCutLengthMm(len)}
                                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                                  draftCutLengthMm === len
                                    ? "border-[#004C97] bg-[#004C97] text-white"
                                    : "border-slate-300 bg-white text-slate-600 hover:border-[#004C97]"
                                }`}
                              >
                                {len === 6000 ? "6000 (Nguyên cây)" : `${len}mm`}
                              </button>
                            ))}
                            <input
                              type="text"
                              value={draftMachiningNote}
                              onChange={(e) => setDraftMachiningNote(e.target.value)}
                              placeholder="Ghi chú gia công (VD: Taro M8)..."
                              className="h-7 w-44 rounded-md border border-slate-300 bg-white px-2 text-[11px] text-slate-800"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddDraftItem}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#004C97] px-3.5 text-xs font-bold text-white hover:bg-[#002F6C] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Thêm dòng nhôm
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3 grid gap-2 sm:grid-cols-12 items-end">
                        <div className="sm:col-span-4">
                          <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                            Chọn phụ kiện / Hạng mục
                          </label>
                          <select
                            value={draftAccSku}
                            onChange={(e) => setDraftAccSku(e.target.value)}
                            className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-900"
                          >
                            {catalogAccessories.map((a) => (
                              <option key={a.sku} value={a.sku}>
                                {a.name} ({a.unit})
                              </option>
                            ))}
                            <option value="__CUSTOM__">
                              + Nhập hạng mục tự do (Gia công / Phụ kiện khác)
                            </option>
                          </select>
                        </div>

                        {draftAccSku === "__CUSTOM__" && (
                          <>
                            <div className="sm:col-span-3">
                              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                                Tên hạng mục *
                              </label>
                              <input
                                type="text"
                                value={draftCustomName}
                                onChange={(e) => setDraftCustomName(e.target.value)}
                                placeholder="VD: Gia công khoan lỗ bắt góc..."
                                className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
                              />
                            </div>
                            <div className="sm:col-span-1">
                              <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                                ĐVT
                              </label>
                              <input
                                type="text"
                                value={draftCustomUnit}
                                onChange={(e) => setDraftCustomUnit(e.target.value)}
                                className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
                              />
                            </div>
                          </>
                        )}

                        <div className={draftAccSku === "__CUSTOM__" ? "sm:col-span-1" : "sm:col-span-2"}>
                          <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                            SL
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={100000}
                            value={draftAccQty}
                            onChange={(e) =>
                              setDraftAccQty(Math.max(1, Number(e.target.value) || 1))
                            }
                            className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-right font-mono text-xs font-bold tabular-nums"
                          />
                        </div>
                        <div className={draftAccSku === "__CUSTOM__" ? "sm:col-span-2" : "sm:col-span-3"}>
                          <label className="mb-1 block text-[10px] font-bold uppercase text-slate-500">
                            Đơn giá (VNĐ)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1000}
                            value={draftAccPrice}
                            onChange={(e) =>
                              setDraftAccPrice(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2 text-right font-mono text-xs font-bold tabular-nums"
                          />
                        </div>
                        <div className={draftAccSku === "__CUSTOM__" ? "sm:col-span-1" : "sm:col-span-3 flex justify-end"}>
                          <button
                            type="button"
                            onClick={handleAddDraftItem}
                            className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg bg-[#004C97] px-3 text-xs font-bold text-white hover:bg-[#002F6C] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Thêm
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Summary Totals + Internal Note */}
                  <div className="grid gap-4 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-6">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Nhân viên lập báo giá
                        </label>
                        <select
                          value={selectedQuote.quotedBy || "Mrs. Châu (0879 176 529)"}
                          onChange={(e) =>
                            setSelectedQuote((prev) =>
                              prev ? { ...prev, quotedBy: e.target.value } : null
                            )
                          }
                          className="h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold"
                        >
                          <option value="Mrs. Châu (0879 176 529)">
                            Mrs. Châu — 0879 176 529
                          </option>
                          <option value="Mrs. Trầm (0905 107 529)">
                            Mrs. Trầm — 0905 107 529
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Ghi chú nội bộ Sales (không gửi khách)
                        </label>
                        <textarea
                          rows={3}
                          value={selectedQuote.internalNote || ""}
                          onChange={(e) =>
                            setSelectedQuote((prev) =>
                              prev
                                ? { ...prev, internalNote: e.target.value }
                                : null
                            )
                          }
                          placeholder="VD: Khách nhà máy KCN Amata, ưu tiên cắt giao trước 16h..."
                          className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-2.5 lg:col-span-6">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">Tạm tính hàng hóa:</span>
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          {formatNumber(pricingSummary.subtotal, 0)} ₫
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">Chiết khấu (VNĐ):</span>
                        <input
                          type="number"
                          min={0}
                          step={10000}
                          value={selectedQuote.discountVnd || 0}
                          onChange={(e) =>
                            setSelectedQuote((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    discountVnd: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  }
                                : null
                            )
                          }
                          className="h-8 w-36 rounded-lg border border-slate-300 bg-white px-2 text-right font-mono font-bold"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">Thuế VAT (%):</span>
                        <div className="flex items-center gap-2">
                          {[0, 8, 10].map((rate) => (
                            <button
                              key={rate}
                              type="button"
                              onClick={() =>
                                setSelectedQuote((prev) =>
                                  prev ? { ...prev, vatRate: rate } : null
                                )
                              }
                              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                                (selectedQuote.vatRate ?? 8) === rate
                                  ? "bg-[#004C97] text-white"
                                  : "border border-slate-300 bg-white text-slate-700"
                              }`}
                            >
                              {rate}%
                            </button>
                          ))}
                          <span className="w-24 text-right font-mono font-semibold text-slate-700">
                            {formatNumber(pricingSummary.vatAmount, 0)} ₫
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-600">Phí vận chuyển (VNĐ):</span>
                        <input
                          type="number"
                          min={0}
                          step={10000}
                          value={selectedQuote.shippingFeeVnd || 0}
                          onChange={(e) =>
                            setSelectedQuote((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    shippingFeeVnd: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  }
                                : null
                            )
                          }
                          className="h-8 w-36 rounded-lg border border-slate-300 bg-white px-2 text-right font-mono font-bold"
                        />
                      </div>
                      <div className="flex items-center justify-between border-t-2 border-[#004C97] pt-2.5 text-sm">
                        <span className="font-extrabold text-slate-900">
                          TỔNG THANH TOÁN:
                        </span>
                        <span className="font-mono text-lg font-extrabold text-[#004C97] tabular-nums">
                          {formatNumber(pricingSummary.grandTotal, 0)} ₫
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* TAB 2: WORKSHOP 1D CUTTING PLAN */
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {workshopPlans.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-500">
                      <div className="font-bold text-slate-700">
                        Chưa có thanh nhôm định hình nào trong đơn để sinh Sơ đồ cắt 1D.
                      </div>
                      <p className="mt-1">
                        Quay lại tab <strong>Tính giá &amp; Báo giá</strong> và thêm mã nhôm cần cắt, hệ thống sẽ tự động tối ưu cây 6m (lưỡi cưa 5mm) ngay lập tức.
                      </p>
                    </div>
                  ) : (
                    <VisualCutPlan
                      plans={workshopPlans}
                      kerfMm={kerfMm}
                      compact
                    />
                  )}
                </div>
              )}
            </div>

            {/* Inline Send Official Quotation Email Panel */}
            {emailPanelOpen && (
              <div className="border-t border-[#C6DCF4] bg-[#F4F7FB] px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#002F6C]">
                    <Mail className="h-4 w-4 text-[#004C97]" />
                    Gửi Bảng Báo Giá Chính Thức qua Email (từ baogia@ttivn.com.vn)
                  </div>
                  <button
                    type="button"
                    onClick={() => setEmailPanelOpen(false)}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-2.5 grid gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      Email khách hàng nhận báo giá *
                    </label>
                    <input
                      type="email"
                      value={emailRecipient}
                      onChange={(e) => setEmailRecipient(e.target.value)}
                      placeholder="VD: muahang@congtykhach.vn"
                      className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#004C97] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-7">
                    <label className="mb-1 block text-[11px] font-bold text-slate-700">
                      Lời nhắn / Thời gian giao hàng (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={emailCustomMessage}
                      onChange={(e) => setEmailCustomMessage(e.target.value)}
                      placeholder="VD: Hàng sẵn kho Biên Hòa, giao trong 1-2 ngày..."
                      className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-[#004C97] focus:outline-none"
                    />
                  </div>
                </div>

                {emailFeedback && (
                  <div
                    className={`mt-2.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                      emailFeedback.type === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {emailFeedback.text}
                  </div>
                )}

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    Tự động lưu đơn giá mới nhất, CC bản lưu về{" "}
                    <strong className="text-slate-700">
                      {COMPANY_INFO.quoteEmail}
                    </strong>{" "}
                    và đổi trạng thái sang Đã báo giá.
                  </span>
                  <Button
                    type="button"
                    variant="cta"
                    size="sm"
                    disabled={sendingEmail}
                    onClick={handleSendQuoteEmail}
                    className="h-9"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sendingEmail
                      ? "Đang gửi báo giá..."
                      : `Gửi Email Báo Giá (${formatNumber(pricingSummary.grandTotal, 0)} đ)`}
                  </Button>
                </div>
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`/admin/quotes/${selectedQuote.id}/print?type=quote`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#004C97] bg-white px-3 text-xs font-bold text-[#004C97] hover:bg-[#E6F0FA]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  In Báo Giá PDF
                </a>
                <a
                  href={`/admin/quotes/${selectedQuote.id}/print?type=workshop&kerf=${kerfMm}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-800 hover:bg-slate-100"
                >
                  <Scissors className="h-3.5 w-3.5" />
                  In Lệnh Cắt Xưởng
                </a>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyZaloReply}
                  className="h-9"
                >
                  {copiedReply ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Đã copy báo giá Zalo
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy báo giá Zalo
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleOpenEmailPanel}
                  className={`h-9 ${
                    emailPanelOpen
                      ? "border-[#004C97] bg-[#E6F0FA] text-[#004C97]"
                      : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                  }`}
                >
                  <Mail className="h-3.5 w-3.5" />
                  Gửi Email Báo Giá
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {savedNotice && (
                  <span className="text-xs font-bold text-emerald-600">
                    ✓ Đã lưu!
                  </span>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={savingQuote}
                  onClick={() => handleSavePricing(false)}
                  className="h-9"
                >
                  <Save className="h-3.5 w-3.5" />
                  Lưu nháp
                </Button>
                <Button
                  type="button"
                  variant="cta"
                  size="sm"
                  disabled={savingQuote}
                  onClick={() => handleSavePricing(true)}
                  className="h-9"
                >
                  Lưu &amp; Đánh dấu Đã báo giá
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
