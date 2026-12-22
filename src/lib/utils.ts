import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, maxFractionDigits = 2): string {
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateCutMetrics(
  cutLengthMm: number,
  quantity: number,
  weightPerMeterKg: number,
  standardLengthM = 6
) {
  const safeLength = Math.max(0, Number(cutLengthMm) || 0);
  const safeQty = Math.max(0, Math.floor(Number(quantity) || 0));
  const safeWeight = Math.max(0, Number(weightPerMeterKg) || 0);
  const safeStd = standardLengthM > 0 ? standardLengthM : 6;

  const totalMeters = Number(((safeLength * safeQty) / 1000).toFixed(3));
  const estimatedBars = totalMeters > 0 ? Math.ceil(totalMeters / safeStd) : 0;
  const estimatedWeightKg = Number((totalMeters * safeWeight).toFixed(2));

  return {
    totalMeters,
    estimatedBars,
    estimatedWeightKg,
  };
}

export function generateQuoteCode(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(100 + Math.random() * 900);
  return `TTI-${yyyy}${mm}${dd}-${rand}`;
}
