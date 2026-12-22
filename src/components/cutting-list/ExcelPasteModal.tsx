"use client";

import React, { useMemo, useState } from "react";
import { FileSpreadsheet, X, CheckCircle2, AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProfileOption } from "@/components/cutting-list/CuttingListWorkspace";

interface ParsedRow {
  lineNo: number;
  raw: string;
  matchedProfile?: ProfileOption;
  skuText: string;
  cutLengthMm: number;
  quantity: number;
  machiningNote: string;
  error?: string;
}

const SAMPLE_PASTE = `30x30B\t1200\t8\tTaro 2 đầu M8
30x30B\t850\t6\tKhoan lỗ Ø6.5
40x40B\t1500\t4\tCắt góc 45°
40x80H\t2000\t2\t`;

export function ExcelPasteModal({
  open,
  onClose,
  profileOptions,
  onImport,
}: {
  open: boolean;
  onClose: () => void;
  profileOptions: ProfileOption[];
  onImport: (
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
}) {
  const [rawText, setRawText] = useState("");

  const profileLookup = useMemo(() => {
    const map = new Map<string, ProfileOption>();
    for (const p of profileOptions) {
      map.set(p.sku.toLowerCase().replace(/\s+/g, ""), p);
    }
    return map;
  }, [profileOptions]);

  const parsedRows: ParsedRow[] = useMemo(() => {
    if (!rawText.trim()) return [];
    return rawText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((raw, idx) => {
        // Hỗ trợ phân tách bằng Tab (copy từ Excel), dấu phẩy, chấm phẩy hoặc |
        const parts = raw.includes("\t")
          ? raw.split("\t")
          : raw.includes("|")
          ? raw.split("|")
          : raw.includes(";")
          ? raw.split(";")
          : raw.split(",");

        const skuText = (parts[0] || "").trim();
        const lenNum = Number((parts[1] || "").replace(/[^\d.]/g, ""));
        const qtyNum = Number((parts[2] || "").replace(/[^\d]/g, ""));
        const machiningNote = (parts.slice(3).join(" ") || "").trim();

        const normKey = skuText.toLowerCase().replace(/\s+/g, "");
        const matchedProfile = profileLookup.get(normKey);

        let error: string | undefined;
        if (!skuText) {
          error = "Thiếu mã nhôm";
        } else if (!Number.isFinite(lenNum) || lenNum < 50 || lenNum > 6000) {
          error = "Chiều dài cắt phải từ 50–6000 mm";
        } else if (!Number.isFinite(qtyNum) || qtyNum < 1) {
          error = "Số lượng phải ≥ 1";
        }

        return {
          lineNo: idx + 1,
          raw,
          matchedProfile,
          skuText: matchedProfile?.sku || skuText,
          cutLengthMm: Math.round(lenNum || 0),
          quantity: Math.floor(qtyNum || 0),
          machiningNote,
          error,
        };
      });
  }, [rawText, profileLookup]);

  const validRows = parsedRows.filter((r) => !r.error);

  if (!open) return null;

  const handleConfirm = () => {
    if (validRows.length === 0) return;
    onImport(
      validRows.map((r) => ({
        sku: r.matchedProfile?.sku || r.skuText,
        name: r.matchedProfile?.name || `Nhôm Định Hình ${r.skuText}`,
        series: r.matchedProfile?.series,
        slotWidthMm: r.matchedProfile?.slotWidthMm,
        weightPerMeterKg: r.matchedProfile?.weightPerMeterKg ?? 0.8,
        standardLengthM: r.matchedProfile?.standardLengthM ?? 6,
        cutLengthMm: r.cutLengthMm,
        quantity: r.quantity,
        machiningNote: r.machiningNote,
      }))
    );
    setRawText("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-[#002F6C] px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-sky-400" />
            <div>
              <h3 className="text-sm font-extrabold">
                Dán Nhanh Danh Sách Cắt Từ Excel / Google Sheets
              </h3>
              <p className="text-[11px] text-slate-300">
                Định dạng mỗi dòng: Mã nhôm [Tab hoặc ,] Chiều dài (mm) [Tab hoặc ,] Số lượng [Tab hoặc ,] Ghi chú
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">
              Dán vùng bảng tính vào ô bên dưới:
            </span>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_PASTE)}
              className="font-bold text-[#004C97] hover:underline cursor-pointer"
            >
              Chèn dữ liệu mẫu để thử
            </button>
          </div>

          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={`30x30B\t1200\t8\tTaro 2 đầu M8\n40x40B\t1500\t4\tKhoan lỗ Ø6.5`}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-900 focus:border-[#004C97] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#004C97]/15"
          />

          {parsedRows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700">
                <span>
                  Xem trước: {validRows.length}/{parsedRows.length} dòng hợp lệ
                </span>
              </div>
              <div className="max-h-52 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-white text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Mã nhôm</th>
                      <th className="px-3 py-2 text-right">Dài (mm)</th>
                      <th className="px-3 py-2 text-right">SL</th>
                      <th className="px-3 py-2">Gia công</th>
                      <th className="px-3 py-2">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.map((row) => (
                      <tr
                        key={row.lineNo}
                        className={row.error ? "bg-red-50/70" : "bg-white"}
                      >
                        <td className="px-3 py-2 font-mono text-slate-400">
                          {row.lineNo}
                        </td>
                        <td className="px-3 py-2 font-mono font-bold text-[#004C97]">
                          {row.skuText || "—"}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {row.cutLengthMm || "—"}
                        </td>
                        <td className="px-3 py-2 text-right font-mono">
                          {row.quantity || "—"}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {row.machiningNote || "—"}
                        </td>
                        <td className="px-3 py-2">
                          {row.error ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              {row.error}
                            </span>
                          ) : row.matchedProfile ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Khớp catalog ({row.matchedProfile.weightPerMeterKg} kg/m)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                              Mã ngoài catalog (vẫn nạp được)
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          <Button
            type="button"
            variant="cta"
            disabled={validRows.length === 0}
            onClick={handleConfirm}
          >
            <Plus className="h-4 w-4" />
            Nạp {validRows.length} dòng vào Bảng Cắt
          </Button>
        </div>
      </div>
    </div>
  );
}
