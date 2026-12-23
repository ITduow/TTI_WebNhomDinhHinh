import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { calculateCutMetrics } from "@/lib/utils";

export const adminQuoteItemSyncSchema = z.object({
  id: z.string().optional(),
  itemType: z.enum(["PROFILE", "ACCESSORY"]).default("PROFILE"),
  profileSku: z.string().trim().min(1, "Vui lòng nhập mã sản phẩm").max(80),
  profileName: z.string().trim().max(200).optional().nullable(),
  cutLengthMm: z.coerce.number().int().min(0).max(12000).default(0),
  quantity: z.coerce.number().int().min(1).max(100000).default(1),
  unit: z.string().trim().min(1).max(30).default("Đoạn"),
  machiningNote: z.string().trim().max(500).optional().nullable(),
  totalMeters: z.coerce.number().min(0).default(0),
  estimatedWeightKg: z.coerce.number().min(0).default(0),
  pricingMode: z.enum(["PER_METER", "PER_KG", "PER_UNIT"]).default("PER_METER"),
  unitPriceVnd: z.coerce.number().int().min(0).default(0),
  machiningFeeVnd: z.coerce.number().int().min(0).default(0),
  lineTotalVnd: z.coerce.number().int().min(0).default(0),
});

export type AdminQuoteItemSyncInput = z.infer<typeof adminQuoteItemSyncSchema>;

function computeServerLineTotal(params: {
  itemType: "PROFILE" | "ACCESSORY";
  pricingMode: "PER_METER" | "PER_KG" | "PER_UNIT";
  quantity: number;
  totalMeters: number;
  estimatedWeightKg: number;
  unitPriceVnd: number;
  machiningFeeVnd: number;
}): number {
  const baseQty =
    params.itemType === "ACCESSORY" || params.pricingMode === "PER_UNIT"
      ? params.quantity
      : params.pricingMode === "PER_KG"
      ? params.estimatedWeightKg
      : params.totalMeters;
  return Math.round(baseQty * params.unitPriceVnd) + params.machiningFeeVnd;
}

/**
 * Synchronizes the full list of QuoteItems for a QuoteRequest inside an open Prisma transaction:
 * - Creates newly added items (added by Admin from quick-quote notes)
 * - Updates edited items (cutLengthMm, quantity, machiningNote, pricing)
 * - Deletes items removed by Admin
 * - Recomputes authoritative totalMeters, estimatedWeightKg, and subtotalVnd
 */
export async function syncQuoteItemsInTx(
  tx: Prisma.TransactionClient,
  quoteId: string,
  incomingItems: AdminQuoteItemSyncInput[]
): Promise<{
  totalMeters: number;
  estimatedWeightKg: number;
  subtotalVnd: number;
}> {
  const existingItems = await tx.quoteItem.findMany({
    where: { quoteRequestId: quoteId },
    select: { id: true },
  });
  const existingIds = new Set(existingItems.map((i) => i.id));

  const incomingExistingIds = new Set(
    incomingItems
      .map((i) => i.id)
      .filter((itemId): itemId is string => Boolean(itemId && existingIds.has(itemId)))
  );

  // Delete removed rows
  const idsToDelete = existingItems
    .map((i) => i.id)
    .filter((existingId) => !incomingExistingIds.has(existingId));

  if (idsToDelete.length > 0) {
    await tx.quoteItem.deleteMany({
      where: {
        quoteRequestId: quoteId,
        id: { in: idsToDelete },
      },
    });
  }

  // Lookup official profile weights for accurate meters & kg
  const profileSkus = Array.from(
    new Set(
      incomingItems
        .filter((i) => i.itemType === "PROFILE")
        .map((i) => i.profileSku)
    )
  );
  const dbProfiles = profileSkus.length
    ? await tx.aluminumProfile.findMany({
        where: { sku: { in: profileSkus } },
        select: { sku: true, name: true, weightPerMeterKg: true, standardLengthM: true },
      })
    : [];
  const profileMap = new Map(dbProfiles.map((p) => [p.sku.toLowerCase(), p]));

  let grandTotalMeters = 0;
  let grandTotalWeight = 0;
  let subtotalVnd = 0;

  for (const item of incomingItems) {
    const isProfile = item.itemType === "PROFILE";
    const dbProfile = isProfile
      ? profileMap.get(item.profileSku.toLowerCase())
      : undefined;

    let totalMeters = 0;
    let estimatedWeightKg = 0;
    const cutLengthMm = isProfile ? Math.max(10, item.cutLengthMm || 6000) : 0;

    if (isProfile) {
      const weightPerMeter =
        dbProfile?.weightPerMeterKg ??
        (item.totalMeters > 0 ? item.estimatedWeightKg / item.totalMeters : 0);
      const metrics = calculateCutMetrics(
        cutLengthMm,
        item.quantity,
        weightPerMeter,
        dbProfile?.standardLengthM ?? 6
      );
      totalMeters = metrics.totalMeters;
      estimatedWeightKg = metrics.estimatedWeightKg;
      grandTotalMeters += totalMeters;
      grandTotalWeight += estimatedWeightKg;
    }

    const pricingMode = isProfile ? item.pricingMode : "PER_UNIT";
    const lineTotalVnd = computeServerLineTotal({
      itemType: item.itemType,
      pricingMode,
      quantity: item.quantity,
      totalMeters,
      estimatedWeightKg,
      unitPriceVnd: item.unitPriceVnd,
      machiningFeeVnd: item.machiningFeeVnd,
    });
    subtotalVnd += lineTotalVnd;

    const payload = {
      itemType: item.itemType,
      profileSku: dbProfile?.sku || item.profileSku,
      profileName:
        item.profileName?.trim() ||
        dbProfile?.name ||
        (isProfile ? `Nhôm ${item.profileSku}` : item.profileSku),
      cutLengthMm,
      quantity: item.quantity,
      unit: item.unit || (isProfile ? "Đoạn" : "Cái"),
      machiningNote: item.machiningNote?.trim() || null,
      totalMeters,
      estimatedWeightKg,
      pricingMode,
      unitPriceVnd: item.unitPriceVnd,
      machiningFeeVnd: item.machiningFeeVnd,
      lineTotalVnd,
    };

    if (item.id && existingIds.has(item.id)) {
      await tx.quoteItem.update({
        where: { id: item.id },
        data: payload,
      });
    } else {
      await tx.quoteItem.create({
        data: {
          quoteRequestId: quoteId,
          ...payload,
        },
      });
    }
  }

  return {
    totalMeters: Number(grandTotalMeters.toFixed(3)),
    estimatedWeightKg: Number(grandTotalWeight.toFixed(2)),
    subtotalVnd,
  };
}
