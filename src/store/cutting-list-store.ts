"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { COMPANY_INFO } from "@/lib/constants";
import { calculateCutMetrics, formatNumber } from "@/lib/utils";
import { optimizeCuttingStock } from "@/lib/cut-optimizer";

export interface CuttingListItem {
  id: string;
  itemType: "PROFILE" | "ACCESSORY";
  sku: string;
  name: string;
  series?: string;
  slotWidthMm?: number | null;
  weightPerMeterKg: number;
  standardLengthM: number;
  cutLengthMm: number;
  quantity: number;
  unit: string;
  machiningNote: string;
}

export interface RecentQuoteSnapshot {
  quoteCode: string;
  createdAt: string;
  totalMeters: number;
  estimatedWeightKg: number;
  itemCount: number;
  items: CuttingListItem[];
}

interface CuttingListState {
  items: CuttingListItem[];
  kerfMm: number;
  recentQuotes: RecentQuoteSnapshot[];
  drawerOpen: boolean;
  setKerfMm: (kerf: number) => void;
  addProfileCut: (input: {
    sku: string;
    name: string;
    series?: string;
    slotWidthMm?: number;
    weightPerMeterKg: number;
    standardLengthM?: number;
    cutLengthMm?: number;
    quantity?: number;
    machiningNote?: string;
    openDrawerOnAdd?: boolean;
  }) => void;
  addProfileCutsBulk: (
    rows: Array<{
      sku: string;
      name: string;
      series?: string;
      slotWidthMm?: number;
      weightPerMeterKg: number;
      standardLengthM?: number;
      cutLengthMm: number;
      quantity: number;
      machiningNote?: string;
    }>
  ) => void;
  addAccessoryItem: (input: {
    sku: string;
    name: string;
    unit?: string;
    quantity?: number;
    machiningNote?: string;
    openDrawerOnAdd?: boolean;
  }) => void;
  addBlankRow: () => void;
  updateItem: (id: string, patch: Partial<CuttingListItem>) => void;
  removeItem: (id: string) => void;
  clearAll: () => void;
  saveRecentQuote: (snapshot: RecentQuoteSnapshot) => void;
  loadItemsFromSnapshot: (items: CuttingListItem[]) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

function createLocalId(): string {
  return `cut_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export const useCuttingListStore = create<CuttingListState>()(
  persist(
    (set) => ({
      items: [],
      kerfMm: 5,
      recentQuotes: [],
      drawerOpen: false,

      setKerfMm: () => set({ kerfMm: 5 }),

      addProfileCut: (input) =>
        set((state) => {
          const cutLengthMm = input.cutLengthMm ?? 1000;
          const quantity = Math.max(1, input.quantity ?? 1);
          const machiningNote = (input.machiningNote ?? "").trim();
          const shouldOpen = input.openDrawerOnAdd ?? false;

          const existingIndex = state.items.findIndex(
            (it) =>
              it.itemType === "PROFILE" &&
              it.sku.toLowerCase() === input.sku.toLowerCase() &&
              it.cutLengthMm === cutLengthMm &&
              it.machiningNote.trim().toLowerCase() ===
                machiningNote.toLowerCase()
          );

          if (existingIndex >= 0) {
            const next = [...state.items];
            next[existingIndex] = {
              ...next[existingIndex],
              quantity: next[existingIndex].quantity + quantity,
            };
            return { items: next, drawerOpen: shouldOpen ? true : state.drawerOpen };
          }

          return {
            items: [
              ...state.items,
              {
                id: createLocalId(),
                itemType: "PROFILE",
                sku: input.sku,
                name: input.name,
                series: input.series,
                slotWidthMm: input.slotWidthMm ?? null,
                weightPerMeterKg: input.weightPerMeterKg,
                standardLengthM: input.standardLengthM ?? 6,
                cutLengthMm,
                quantity,
                unit: "Đoạn",
                machiningNote,
              },
            ],
            drawerOpen: shouldOpen ? true : state.drawerOpen,
          };
        }),

      addProfileCutsBulk: (rows) =>
        set((state) => {
          const next = [...state.items];
          for (const row of rows) {
            const note = (row.machiningNote ?? "").trim();
            const existingIdx = next.findIndex(
              (it) =>
                it.itemType === "PROFILE" &&
                it.sku.toLowerCase() === row.sku.toLowerCase() &&
                it.cutLengthMm === row.cutLengthMm &&
                it.machiningNote.trim().toLowerCase() === note.toLowerCase()
            );
            if (existingIdx >= 0) {
              next[existingIdx] = {
                ...next[existingIdx],
                quantity: next[existingIdx].quantity + Math.max(1, row.quantity),
              };
            } else {
              next.push({
                id: createLocalId(),
                itemType: "PROFILE",
                sku: row.sku,
                name: row.name,
                series: row.series,
                slotWidthMm: row.slotWidthMm ?? null,
                weightPerMeterKg: row.weightPerMeterKg,
                standardLengthM: row.standardLengthM ?? 6,
                cutLengthMm: row.cutLengthMm,
                quantity: Math.max(1, row.quantity),
                unit: "Đoạn",
                machiningNote: note,
              });
            }
          }
          return { items: next };
        }),

      addAccessoryItem: (input) =>
        set((state) => {
          const quantity = Math.max(1, input.quantity ?? 10);
          const shouldOpen = input.openDrawerOnAdd ?? false;
          const existingIndex = state.items.findIndex(
            (it) =>
              it.itemType === "ACCESSORY" &&
              it.sku.toLowerCase() === input.sku.toLowerCase()
          );

          if (existingIndex >= 0) {
            const next = [...state.items];
            next[existingIndex] = {
              ...next[existingIndex],
              quantity: next[existingIndex].quantity + quantity,
            };
            return { items: next, drawerOpen: shouldOpen ? true : state.drawerOpen };
          }

          return {
            items: [
              ...state.items,
              {
                id: createLocalId(),
                itemType: "ACCESSORY",
                sku: input.sku,
                name: input.name,
                weightPerMeterKg: 0,
                standardLengthM: 6,
                cutLengthMm: 0,
                quantity,
                unit: input.unit || "Cái",
                machiningNote: input.machiningNote || "",
              },
            ],
            drawerOpen: shouldOpen ? true : state.drawerOpen,
          };
        }),

      addBlankRow: () =>
        set((state) => ({
          items: [
            ...state.items,
            {
              id: createLocalId(),
              itemType: "PROFILE",
              sku: "30x30B",
              name: "Nhôm Định Hình 30x30B",
              series: "30",
              slotWidthMm: 8,
              weightPerMeterKg: 0.8,
              standardLengthM: 6,
              cutLengthMm: 1000,
              quantity: 4,
              unit: "Đoạn",
              machiningNote: "",
            },
          ],
        })),

      updateItem: (id, patch) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        })),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),

      clearAll: () => set({ items: [] }),

      saveRecentQuote: (snapshot) =>
        set((state) => ({
          recentQuotes: [snapshot, ...state.recentQuotes].slice(0, 6),
        })),

      loadItemsFromSnapshot: (snapshotItems) =>
        set({
          items: snapshotItems.map((it) => ({ ...it, id: createLocalId() })),
        }),

      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
    }),
    {
      name: "tti-cutting-list-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        kerfMm: 5,
        recentQuotes: state.recentQuotes,
      }),
      merge: (persistedState, currentState) => {
        const LEGACY_SKU_MAP: Record<
          string,
          { sku: string; name: string; weightPerMeterKg: number }
        > = {
          "14x25": { sku: "10x30", name: "Nhôm Định Hình 10x30", weightPerMeterKg: 0.415 },
          "30x30H": { sku: "30x30H1.8", name: "Nhôm Định Hình 30x30H1.8", weightPerMeterKg: 0.88 },
          "30x60AB": { sku: "30x60B", name: "Nhôm Định Hình 30x60B", weightPerMeterKg: 1.405 },
          "30x60H": { sku: "30x60H1.8", name: "Nhôm Định Hình 30x60H1.8", weightPerMeterKg: 1.43 },
          "40x40": { sku: "40x40B", name: "Nhôm Định Hình 40x40B", weightPerMeterKg: 1.616 },
          "40x60": { sku: "40x60F1.5", name: "Nhôm Định Hình 40x60F1.5", weightPerMeterKg: 1.242 },
          "60x60B": { sku: "60x60", name: "Nhôm Định Hình 60x60 (Rãnh 8)", weightPerMeterKg: 2.43 },
          "80x80": { sku: "80x80H2.5", name: "Nhôm Định Hình 80x80H2.5", weightPerMeterKg: 4.35 },
        };

        const p = (persistedState as Partial<CuttingListState>) || {};
        const migratedItems = (p.items || []).map((item) => {
          if (item.itemType !== "PROFILE") return item;
          const mapped = LEGACY_SKU_MAP[item.sku];
          if (!mapped) return item;
          return {
            ...item,
            sku: mapped.sku,
            name: mapped.name,
            weightPerMeterKg: mapped.weightPerMeterKg,
          };
        });

        return {
          ...currentState,
          ...p,
          items: migratedItems,
          kerfMm: 5,
        };
      },
    }
  )
);

export function summarizeCuttingList(items: CuttingListItem[], kerfMm = 5) {
  const profileItems = items.filter((i) => i.itemType === "PROFILE");
  const accessoryItems = items.filter((i) => i.itemType === "ACCESSORY");

  const optimization = optimizeCuttingStock(
    profileItems.map((p) => ({
      sku: p.sku,
      name: p.name,
      cutLengthMm: p.cutLengthMm,
      quantity: p.quantity,
      weightPerMeterKg: p.weightPerMeterKg,
      standardLengthM: p.standardLengthM,
      machiningNote: p.machiningNote,
    })),
    kerfMm
  );

  let totalMeters = 0;
  let totalWeightKg = 0;
  let totalProfilePieces = 0;
  let totalEstimatedBars6m = 0;

  for (const skuOpt of optimization) {
    totalMeters += skuOpt.totalCutMeters;
    totalWeightKg += skuOpt.estimatedWeightKg;
    totalProfilePieces += skuOpt.totalPieces;
    totalEstimatedBars6m += skuOpt.totalBars;
  }

  return {
    totalMeters: Number(totalMeters.toFixed(2)),
    totalWeightKg: Number(totalWeightKg.toFixed(2)),
    totalEstimatedBars6m,
    totalProfilePieces,
    totalAccessoryLines: accessoryItems.length,
    skuBreakdown: optimization.map((o) => ({
      sku: o.sku,
      name: o.name,
      totalMeters: o.totalCutMeters,
      standardLengthM: o.standardLengthMm / 1000,
      estimatedBars: o.totalBars,
      estimatedWeightKg: o.estimatedWeightKg,
      overallEfficiencyPct: o.overallEfficiencyPct,
      totalLeftoverMm: o.totalLeftoverMm,
      bars: o.bars,
    })),
    optimization,
  };
}

export function buildZaloQuoteText(
  items: CuttingListItem[],
  customer?: { name?: string; company?: string; phone?: string; note?: string },
  kerfMm = 5
): string {
  const summary = summarizeCuttingList(items, kerfMm);
  const profiles = items.filter((i) => i.itemType === "PROFILE");
  const accessories = items.filter((i) => i.itemType === "ACCESSORY");

  const lines: string[] = [
    `[YÊU CẦU BÁO GIÁ NHÔM ĐỊNH HÌNH - TTI INDUSTRIAL]`,
    `Gửi: Mrs. Châu (${COMPANY_INFO.hotlines[0].phone}) / Mrs. Trầm (${COMPANY_INFO.hotlines[1].phone})`,
    `----------------------------------------`,
  ];

  if (customer?.name || customer?.company || customer?.phone) {
    if (customer.company) lines.push(`Công ty: ${customer.company}`);
    if (customer.name) lines.push(`Người liên hệ: ${customer.name}`);
    if (customer.phone) lines.push(`SĐT/Zalo: ${customer.phone}`);
    lines.push(`----------------------------------------`);
  }

  if (profiles.length > 0) {
    lines.push(`1. DANH SÁCH CẮT NHÔM ĐỊNH HÌNH (mạch cắt ${kerfMm}mm):`);
    profiles.forEach((item, idx) => {
      const m = calculateCutMetrics(
        item.cutLengthMm,
        item.quantity,
        item.weightPerMeterKg,
        item.standardLengthM
      );
      const notePart = item.machiningNote
        ? ` | Gia công: ${item.machiningNote}`
        : "";
      lines.push(
        `${idx + 1}) ${item.sku}: dài ${formatNumber(item.cutLengthMm, 0)}mm x ${item.quantity} đoạn = ${formatNumber(m.totalMeters, 2)}m (~${formatNumber(m.estimatedWeightKg, 2)}kg)${notePart}`
      );
    });
    lines.push(``);
    lines.push(`* TỔNG HỢP PHÔI TỐI ƯU CÂY 6M:`);
    summary.skuBreakdown.forEach((b) => {
      lines.push(
        `  - ${b.sku}: ${formatNumber(b.totalMeters, 2)}m -> ${b.estimatedBars} cây 6m (hiệu suất ${b.overallEfficiencyPct}%, ~${formatNumber(b.estimatedWeightKg, 2)}kg)`
      );
    });
    lines.push(
      `=> Tổng mét dài: ${formatNumber(summary.totalMeters, 2)}m | Tối ưu: ${summary.totalEstimatedBars6m} cây 6m | Trọng lượng: ~${formatNumber(summary.totalWeightKg, 2)}kg`
    );
  }

  if (accessories.length > 0) {
    lines.push(``);
    lines.push(`2. PHỤ KIỆN LẮP RÁP ĐỒNG BỘ:`);
    accessories.forEach((item, idx) => {
      const notePart = item.machiningNote ? ` (${item.machiningNote})` : "";
      lines.push(
        `${idx + 1}) [${item.sku}] ${item.name}: ${item.quantity} ${item.unit}${notePart}`
      );
    });
  }

  if (customer?.note) {
    lines.push(``);
    lines.push(`Ghi chú thêm: ${customer.note}`);
  }

  lines.push(`----------------------------------------`);
  lines.push(`Email nhận báo giá TTI: ${COMPANY_INFO.quoteEmail}`);

  return lines.join("\n");
}
