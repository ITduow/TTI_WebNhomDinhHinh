export interface CutInputPiece {
  sku: string;
  name?: string;
  cutLengthMm: number;
  quantity: number;
  weightPerMeterKg?: number;
  standardLengthM?: number;
  machiningNote?: string | null;
}

export interface OptimizedBar {
  barIndex: number;
  standardLengthMm: number;
  cuts: number[];
  usedCutMm: number;
  kerfLossMm: number;
  leftoverMm: number;
  utilizationPct: number;
}

export interface SkuCutOptimization {
  sku: string;
  name: string;
  standardLengthMm: number;
  kerfMm: number;
  totalPieces: number;
  totalCutMeters: number;
  totalStockMeters: number;
  totalBars: number;
  totalLeftoverMm: number;
  overallEfficiencyPct: number;
  estimatedWeightKg: number;
  oversizedCount: number;
  bars: OptimizedBar[];
}

/**
 * Thuật toán tối ưu cắt phôi 1D (First-Fit Decreasing - FFD) có tính hao hụt mạch cắt (saw kerf).
 * Nhóm các đoạn cắt theo từng mã SKU và sắp xếp vào các cây nhôm nguyên (mặc định 6000mm).
 */
export function optimizeCuttingStock(
  items: CutInputPiece[],
  kerfMm = 5
): SkuCutOptimization[] {
  const safeKerf = Math.max(0, Math.min(15, Math.round(kerfMm)));

  const grouped = new Map<
    string,
    {
      sku: string;
      name: string;
      standardLengthMm: number;
      weightPerMeterKg: number;
      pieces: number[];
    }
  >();

  for (const item of items) {
    const len = Math.round(Number(item.cutLengthMm) || 0);
    const qty = Math.min(2000, Math.max(0, Math.floor(Number(item.quantity) || 0)));
    if (len <= 0 || qty <= 0) continue;

    const key = item.sku.trim().toUpperCase();
    const stdMm = Math.round((item.standardLengthM || 6) * 1000);

    let bucket = grouped.get(key);
    if (!bucket) {
      bucket = {
        sku: item.sku.trim(),
        name: item.name || `Nhôm ${item.sku.trim()}`,
        standardLengthMm: stdMm > 0 ? stdMm : 6000,
        weightPerMeterKg: item.weightPerMeterKg || 0,
        pieces: [],
      };
      grouped.set(key, bucket);
    }

    for (let i = 0; i < qty; i++) {
      bucket.pieces.push(len);
    }
  }

  const results: SkuCutOptimization[] = [];

  for (const bucket of grouped.values()) {
    // Sắp xếp giảm dần theo chiều dài để tối ưu ghép phôi (FFD)
    const sorted = [...bucket.pieces].sort((a, b) => b - a);
    const stdMm = bucket.standardLengthMm;

    const openBars: { cuts: number[]; usedCutMm: number; kerfLossMm: number }[] =
      [];
    let oversizedCount = 0;

    for (const piece of sorted) {
      if (piece > stdMm) {
        oversizedCount++;
        openBars.push({ cuts: [piece], usedCutMm: piece, kerfLossMm: 0 });
        continue;
      }

      // Tìm cây đang mở còn vừa đủ chứa đoạn cắt + 1 mạch cắt (nếu đã có đoạn trước)
      let placed = false;
      for (const bar of openBars) {
        const additionalKerf = bar.cuts.length > 0 ? safeKerf : 0;
        const needed = bar.usedCutMm + bar.kerfLossMm + additionalKerf + piece;
        if (needed <= stdMm) {
          bar.cuts.push(piece);
          bar.usedCutMm += piece;
          bar.kerfLossMm += additionalKerf;
          placed = true;
          break;
        }
      }

      if (!placed) {
        openBars.push({
          cuts: [piece],
          usedCutMm: piece,
          kerfLossMm: 0,
        });
      }
    }

    const bars: OptimizedBar[] = openBars.map((bar, idx) => {
      // Nếu còn phần thừa > 0 sau đoạn cuối cùng, nhát cắt cuối cũng mất 1 mạch cắt (trừ khi vừa khít 6000mm)
      const trailingKerf =
        bar.usedCutMm + bar.kerfLossMm < stdMm ? Math.min(safeKerf, stdMm - bar.usedCutMm - bar.kerfLossMm) : 0;
      const totalKerf = bar.kerfLossMm + trailingKerf;
      const leftoverMm = Math.max(0, stdMm - bar.usedCutMm - totalKerf);
      const utilizationPct = Math.min(
        100,
        Math.round((bar.usedCutMm / stdMm) * 100)
      );

      return {
        barIndex: idx + 1,
        standardLengthMm: stdMm,
        cuts: bar.cuts,
        usedCutMm: bar.usedCutMm,
        kerfLossMm: totalKerf,
        leftoverMm,
        utilizationPct,
      };
    });

    const totalCutMm = sorted.reduce((acc, v) => acc + v, 0);
    const totalCutMeters = Number((totalCutMm / 1000).toFixed(2));
    const totalStockMeters = Number(((bars.length * stdMm) / 1000).toFixed(2));
    const totalLeftoverMm = bars.reduce((acc, b) => acc + b.leftoverMm, 0);
    const overallEfficiencyPct =
      totalStockMeters > 0
        ? Math.min(100, Math.round((totalCutMeters / totalStockMeters) * 100))
        : 0;
    const estimatedWeightKg = Number(
      (totalCutMeters * bucket.weightPerMeterKg).toFixed(2)
    );

    results.push({
      sku: bucket.sku,
      name: bucket.name,
      standardLengthMm: stdMm,
      kerfMm: safeKerf,
      totalPieces: sorted.length,
      totalCutMeters,
      totalStockMeters,
      totalBars: bars.length,
      totalLeftoverMm,
      overallEfficiencyPct,
      estimatedWeightKg,
      oversizedCount,
      bars,
    });
  }

  return results;
}
