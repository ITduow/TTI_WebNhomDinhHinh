"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Layers,
  Wrench,
  X,
  Upload,
  Check,
  AlertCircle,
  Search,
  Sparkles,
  Star,
  LayoutGrid,
  Table as TableIcon,
  Globe,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  ACCESSORY_CATEGORIES,
  ACCESSORY_CATEGORY_MAP,
  LOAD_GRADES,
  SERIES_LIST,
  SLOT_WIDTHS,
} from "@/lib/constants";
import { generateAutoSeoMeta } from "@/lib/seo";
import { formatNumber, slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AdminProfileItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  series: string;
  loadGrade: string;
  widthMm: number;
  heightMm: number;
  slotWidthMm: number;
  wallThicknessMm: number;
  weightPerMeterKg: number;
  standardLengthM: number;
  alloy: string;
  surfaceFinish: string;
  images: string[];
  crossSectionImage: string | null;
  cadFileUrl: string | null;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  isFeatured: boolean;
  isActive: boolean;
  accessoryIds: string[];
}

export interface AdminAccessoryItem {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  compatibleSeries: string[];
  compatibleSlotWidthMm: number | null;
  material: string;
  unit: string;
  image: string | null;
  description: string | null;
  isActive: boolean;
}

const EMPTY_PROFILE: Omit<AdminProfileItem, "id"> = {
  sku: "",
  slug: "",
  name: "",
  series: "30",
  loadGrade: "Standard",
  widthMm: 30,
  heightMm: 30,
  slotWidthMm: 8,
  wallThicknessMm: 1.8,
  weightPerMeterKg: 0.8,
  standardLengthM: 6,
  alloy: "6063-T5",
  surfaceFinish: "Anode mờ bạc",
  images: [],
  crossSectionImage: "",
  cadFileUrl: "",
  description: "",
  metaTitle: "",
  metaDescription: "",
  isFeatured: false,
  isActive: true,
  accessoryIds: [],
};

const EMPTY_ACCESSORY: Omit<AdminAccessoryItem, "id"> = {
  sku: "",
  slug: "",
  name: "",
  category: "con-truot",
  compatibleSeries: ["30", "40"],
  compatibleSlotWidthMm: 8,
  material: "Thép carbon mạ Niken",
  unit: "Cái",
  image: "",
  description: "",
  isActive: true,
};

export function ProductsManagerClient({
  initialProfiles,
  initialAccessories,
}: {
  initialProfiles: AdminProfileItem[];
  initialAccessories: AdminAccessoryItem[];
}) {
  const [tab, setTab] = useState<"profiles" | "accessories">("profiles");
  const [profileView, setProfileView] = useState<"table" | "grid">("table");
  const [profiles, setProfiles] = useState<AdminProfileItem[]>(initialProfiles);
  const [accessories, setAccessories] =
    useState<AdminAccessoryItem[]>(initialAccessories);

  // Filter state
  const [searchQ, setSearchQ] = useState("");
  const [filterSeries, setFilterSeries] = useState("");
  const [filterSlot, setFilterSlot] = useState("");
  const [filterVisibility, setFilterVisibility] = useState<
    "ALL" | "ACTIVE" | "HIDDEN"
  >("ALL");
  const [filterAccCategory, setFilterAccCategory] = useState("");
  const [togglingFeaturedId, setTogglingFeaturedId] = useState<string | null>(
    null
  );
  const [togglingActiveId, setTogglingActiveId] = useState<string | null>(null);

  // Profile modal state
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);
  const [profileForm, setProfileForm] =
    useState<Omit<AdminProfileItem, "id">>(EMPTY_PROFILE);

  // Accessory modal state
  const [accModalOpen, setAccModalOpen] = useState(false);
  const [editingAccId, setEditingAccId] = useState<string | null>(null);
  const [accForm, setAccForm] =
    useState<Omit<AdminAccessoryItem, "id">>(EMPTY_ACCESSORY);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const hiddenProfilesCount = useMemo(
    () => profiles.filter((p) => !p.isActive).length,
    [profiles]
  );
  const hiddenAccessoriesCount = useMemo(
    () => accessories.filter((a) => !a.isActive).length,
    [accessories]
  );

  const filteredProfiles = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return profiles.filter((p) => {
      if (filterSeries && p.series !== filterSeries) return false;
      if (filterSlot && String(p.slotWidthMm) !== filterSlot) return false;
      if (filterVisibility === "ACTIVE" && !p.isActive) return false;
      if (filterVisibility === "HIDDEN" && p.isActive) return false;
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q)
      );
    });
  }, [profiles, searchQ, filterSeries, filterSlot, filterVisibility]);

  const filteredAccessories = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return accessories.filter((a) => {
      if (filterAccCategory && a.category !== filterAccCategory) return false;
      if (filterVisibility === "ACTIVE" && !a.isActive) return false;
      if (filterVisibility === "HIDDEN" && a.isActive) return false;
      if (!q) return true;
      return (
        a.sku.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.material.toLowerCase().includes(q)
      );
    });
  }, [accessories, searchQ, filterAccCategory, filterVisibility]);

  const handleUploadAsset = async (
    file: File,
    folder: "profiles" | "accessories" | "cad"
  ): Promise<string | null> => {
    setUploadingField(folder);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload file thất bại.");
        return null;
      }
      return data.url;
    } catch {
      setError("Lỗi upload file.");
      return null;
    } finally {
      setUploadingField(null);
    }
  };

  // Quick Inline Featured Toggle
  const handleToggleFeaturedInline = async (p: AdminProfileItem) => {
    setTogglingFeaturedId(p.id);
    try {
      const res = await fetch(`/api/admin/profiles/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !p.isFeatured }),
      });
      if (res.ok) {
        const json = await res.json();
        setProfiles((prev) =>
          prev.map((it) => (it.id === p.id ? json.data : it))
        );
      }
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  // Quick Inline Active/Hidden Toggle (Out-of-stock hide)
  const handleToggleProfileActiveInline = async (p: AdminProfileItem) => {
    setTogglingActiveId(p.id);
    try {
      const res = await fetch(`/api/admin/profiles/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      if (res.ok) {
        const json = await res.json();
        setProfiles((prev) =>
          prev.map((it) => (it.id === p.id ? json.data : it))
        );
      }
    } finally {
      setTogglingActiveId(null);
    }
  };

  const handleToggleAccessoryActiveInline = async (a: AdminAccessoryItem) => {
    setTogglingActiveId(a.id);
    try {
      const res = await fetch(`/api/admin/accessories/${a.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !a.isActive }),
      });
      if (res.ok) {
        const json = await res.json();
        setAccessories((prev) =>
          prev.map((it) => (it.id === a.id ? json.data : it))
        );
      }
    } finally {
      setTogglingActiveId(null);
    }
  };

  // Auto-generate Google-friendly Meta Title & Meta Description from technical specs
  const handleAutoGenerateSeo = () => {
    const generated = generateAutoSeoMeta({
      sku: profileForm.sku,
      name: profileForm.name,
      series: profileForm.series,
      slotWidthMm: Number(profileForm.slotWidthMm) || 0,
      wallThicknessMm: Number(profileForm.wallThicknessMm) || 0,
      weightPerMeterKg: Number(profileForm.weightPerMeterKg) || 0,
      alloy: profileForm.alloy || "6063-T5",
    });
    setProfileForm((prev) => ({
      ...prev,
      metaTitle: generated.metaTitle,
      metaDescription: generated.metaDescription,
    }));
  };

  // Auto-assign accessories matching series & slot
  const handleAutoAssignAccessories = () => {
    const matchedIds = accessories
      .filter((acc) => {
        const seriesHit = acc.compatibleSeries.includes(profileForm.series);
        const slotHit =
          acc.compatibleSlotWidthMm === null ||
          acc.compatibleSlotWidthMm === profileForm.slotWidthMm ||
          acc.category === "chan-tang-chinh" ||
          acc.category === "ban-le" ||
          acc.category === "nap-bit";
        return seriesHit && slotHit;
      })
      .map((a) => a.id);

    setProfileForm((prev) => ({
      ...prev,
      accessoryIds: matchedIds,
    }));
  };

  // --- PROFILE CRUD ---
  const openNewProfile = () => {
    setError(null);
    setEditingProfileId(null);
    setProfileForm(EMPTY_PROFILE);
    setProfileModalOpen(true);
  };

  const openEditProfile = (p: AdminProfileItem) => {
    setError(null);
    setEditingProfileId(p.id);
    setProfileForm({
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      series: p.series,
      loadGrade: p.loadGrade,
      widthMm: p.widthMm,
      heightMm: p.heightMm,
      slotWidthMm: p.slotWidthMm,
      wallThicknessMm: p.wallThicknessMm,
      weightPerMeterKg: p.weightPerMeterKg,
      standardLengthM: p.standardLengthM,
      alloy: p.alloy,
      surfaceFinish: p.surfaceFinish,
      images: p.images || [],
      crossSectionImage: p.crossSectionImage || "",
      cadFileUrl: p.cadFileUrl || "",
      description: p.description || "",
      metaTitle: p.metaTitle || "",
      metaDescription: p.metaDescription || "",
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      accessoryIds: p.accessoryIds || [],
    });
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        ...profileForm,
        slug: profileForm.slug || slugify(`nhom-dinh-hinh-${profileForm.sku}`),
        crossSectionImage: profileForm.crossSectionImage || null,
        cadFileUrl: profileForm.cadFileUrl || null,
        description: profileForm.description || null,
        metaTitle: profileForm.metaTitle || null,
        metaDescription: profileForm.metaDescription || null,
      };

      const url = editingProfileId
        ? `/api/admin/profiles/${editingProfileId}`
        : "/api/admin/profiles";
      const method = editingProfileId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể lưu thông tin nhôm.");
        return;
      }

      if (editingProfileId) {
        setProfiles((prev) =>
          prev.map((p) => (p.id === editingProfileId ? json.data : p))
        );
      } else {
        setProfiles((prev) => [json.data, ...prev]);
      }
      setProfileModalOpen(false);
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async (id: string, sku: string) => {
    if (!confirm(`Xác nhận xóa mã nhôm ${sku}?`)) return;
    const res = await fetch(`/api/admin/profiles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProfiles((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const toggleProfileAccessory = (accId: string) => {
    setProfileForm((prev) => ({
      ...prev,
      accessoryIds: prev.accessoryIds.includes(accId)
        ? prev.accessoryIds.filter((id) => id !== accId)
        : [...prev.accessoryIds, accId],
    }));
  };

  // --- ACCESSORY CRUD ---
  const openNewAccessory = () => {
    setError(null);
    setEditingAccId(null);
    setAccForm(EMPTY_ACCESSORY);
    setAccModalOpen(true);
  };

  const openEditAccessory = (a: AdminAccessoryItem) => {
    setError(null);
    setEditingAccId(a.id);
    setAccForm({
      sku: a.sku,
      slug: a.slug,
      name: a.name,
      category: a.category,
      compatibleSeries: a.compatibleSeries || [],
      compatibleSlotWidthMm: a.compatibleSlotWidthMm,
      material: a.material,
      unit: a.unit,
      image: a.image || "",
      description: a.description || "",
      isActive: a.isActive,
    });
    setAccModalOpen(true);
  };

  const handleSaveAccessory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        ...accForm,
        slug: accForm.slug || slugify(accForm.name || accForm.sku),
        compatibleSlotWidthMm: accForm.compatibleSlotWidthMm || null,
        image: accForm.image || null,
        description: accForm.description || null,
      };
      const url = editingAccId
        ? `/api/admin/accessories/${editingAccId}`
        : "/api/admin/accessories";
      const method = editingAccId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể lưu phụ kiện.");
        return;
      }

      if (editingAccId) {
        setAccessories((prev) =>
          prev.map((a) => (a.id === editingAccId ? json.data : a))
        );
      } else {
        setAccessories((prev) => [json.data, ...prev]);
      }
      setAccModalOpen(false);
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccessory = async (id: string, sku: string) => {
    if (!confirm(`Xác nhận xóa phụ kiện ${sku}?`)) return;
    const res = await fetch(`/api/admin/accessories/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAccessories((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const toggleAccSeries = (code: string) => {
    setAccForm((prev) => ({
      ...prev,
      compatibleSeries: prev.compatibleSeries.includes(code)
        ? prev.compatibleSeries.filter((s) => s !== code)
        : [...prev.compatibleSeries, code],
    }));
  };

  return (
    <div className="space-y-5">
      {/* Toolbar: Tabs + Search/Filter + Create Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("profiles");
              setSearchQ("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "profiles"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-white"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Thanh Nhôm ({profiles.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("accessories");
              setSearchQ("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "accessories"
                ? "bg-[#004C97] text-white"
                : "text-slate-600 hover:bg-white"
            }`}
          >
            <Wrench className="h-3.5 w-3.5" />
            Phụ Kiện ({accessories.length})
          </button>
        </div>

        {/* Dynamic Search & Filters */}
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={
                tab === "profiles"
                  ? "Tìm mã SKU (30x30B, 45x45)..."
                  : "Tìm mã hoặc tên phụ kiện..."
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-slate-50 pl-8 pr-3 text-xs focus:border-[#004C97] focus:bg-white focus:outline-none"
            />
          </div>

          {tab === "profiles" ? (
            <>
              <select
                value={filterSeries}
                onChange={(e) => setFilterSeries(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="">Tất cả hệ</option>
                {SERIES_LIST.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.label}
                  </option>
                ))}
              </select>
              <select
                value={filterSlot}
                onChange={(e) => setFilterSlot(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="">Tất cả rãnh</option>
                {SLOT_WIDTHS.map((s) => (
                  <option key={s} value={String(s)}>
                    Rãnh {s}mm
                  </option>
                ))}
              </select>
              <select
                value={filterVisibility}
                onChange={(e) =>
                  setFilterVisibility(
                    e.target.value as "ALL" | "ACTIVE" | "HIDDEN"
                  )
                }
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Tất cả kho ({profiles.length})</option>
                <option value="ACTIVE">
                  Đang hiện ({profiles.length - hiddenProfilesCount})
                </option>
                <option value="HIDDEN">
                  Đang ẩn / Hết kho ({hiddenProfilesCount})
                </option>
              </select>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setProfileView("table")}
                  className={`rounded-md p-1.5 cursor-pointer ${
                    profileView === "table"
                      ? "bg-[#004C97] text-white"
                      : "text-slate-500 hover:bg-white"
                  }`}
                  title="Xem dạng bảng"
                >
                  <TableIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setProfileView("grid")}
                  className={`rounded-md p-1.5 cursor-pointer ${
                    profileView === "grid"
                      ? "bg-[#004C97] text-white"
                      : "text-slate-500 hover:bg-white"
                  }`}
                  title="Xem dạng lưới ảnh"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <>
              <select
                value={filterAccCategory}
                onChange={(e) => setFilterAccCategory(e.target.value)}
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="">Tất cả nhóm phụ kiện</option>
                {ACCESSORY_CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                value={filterVisibility}
                onChange={(e) =>
                  setFilterVisibility(
                    e.target.value as "ALL" | "ACTIVE" | "HIDDEN"
                  )
                }
                className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Tất cả kho ({accessories.length})</option>
                <option value="ACTIVE">
                  Đang hiện ({accessories.length - hiddenAccessoriesCount})
                </option>
                <option value="HIDDEN">
                  Đang ẩn / Hết kho ({hiddenAccessoriesCount})
                </option>
              </select>
            </>
          )}
        </div>

        {tab === "profiles" ? (
          <Button type="button" variant="cta" size="sm" onClick={openNewProfile}>
            <Plus className="h-4 w-4" />
            Thêm Mã Nhôm
          </Button>
        ) : (
          <Button
            type="button"
            variant="cta"
            size="sm"
            onClick={openNewAccessory}
          >
            <Plus className="h-4 w-4" />
            Thêm Phụ Kiện
          </Button>
        )}
      </div>

      {/* PROFILES TABLE OR VISUAL GRID */}
      {tab === "profiles" && profileView === "grid" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProfiles.map((p) => (
            <div
              key={p.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-2xs transition-all hover:border-[#004C97] hover:shadow-md ${
                p.isActive
                  ? "border-slate-200"
                  : "border-red-200 bg-red-50/20 opacity-80"
              }`}
            >
              <div className="relative flex aspect-[4/3] items-center justify-center border-b border-slate-100 bg-white p-4">
                <img
                  src={
                    p.images?.[1] ||
                    p.images?.[0] ||
                    "/images/profiles/30x30b/section.png"
                  }
                  alt={p.sku}
                  className={`max-h-full max-w-full object-contain ${
                    !p.isActive ? "grayscale opacity-60" : ""
                  }`}
                />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-[#E6F0FA] px-2 py-0.5 font-mono text-[10px] font-bold text-[#004C97]">
                  Hệ {p.series} • Rãnh {p.slotWidthMm}mm
                </span>
                {!p.isActive && (
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                    <EyeOff className="h-3 w-3" /> Đang ẩn (Hết kho)
                  </span>
                )}
                <div className="absolute right-2.5 top-2.5 flex items-center gap-1">
                  <button
                    type="button"
                    disabled={togglingActiveId === p.id}
                    onClick={() => handleToggleProfileActiveInline(p)}
                    className={`rounded-md border p-1.5 cursor-pointer ${
                      p.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                    }`}
                    title={
                      p.isActive
                        ? "Đang hiển thị — Bấm để ẩn khi hết kho"
                        : "Đang ẩn — Bấm để hiển thị lại"
                    }
                  >
                    {p.isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={togglingFeaturedId === p.id}
                    onClick={() => handleToggleFeaturedInline(p)}
                    className={`rounded-md border p-1.5 cursor-pointer ${
                      p.isFeatured
                        ? "border-[#BFDBFE] bg-[#E6F0FA] text-[#004C97]"
                        : "border-slate-200 bg-white text-slate-300 hover:text-slate-500"
                    }`}
                    title="Bật/tắt nổi bật"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        p.isFeatured ? "fill-[#004C97]" : ""
                      }`}
                    />
                  </button>
                </div>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <div className="font-mono text-sm font-extrabold text-[#004C97]">
                  {p.sku}
                </div>
                <div className="truncate text-xs font-semibold text-slate-800">
                  {p.name}
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-600">
                  <span>Dày {formatNumber(p.wallThicknessMm, 2)}mm</span>
                  <span className="font-bold text-slate-900">
                    {formatNumber(p.weightPerMeterKg, 2)} kg/m
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEditProfile(p)}
                    className="h-8 flex-1 text-xs"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Sửa ({p.accessoryIds.length} PK)
                  </Button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProfile(p.id, p.sku)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "profiles" && profileView === "table" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          {/* Mobile Product Admin Cards (< md) */}
          <div className="divide-y divide-slate-200 p-3 md:hidden">
            {filteredProfiles.map((p) => (
              <div key={p.id} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                  <img
                    src={
                      p.images?.[1] ||
                      p.images?.[0] ||
                      "/images/profiles/30x30b/section.png"
                    }
                    alt={p.sku}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-xs font-extrabold text-[#004C97]">
                      {p.sku}
                    </span>
                    <span className="rounded bg-[#E6F0FA] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#004C97]">
                      {p.series === "khac" ? "Khác" : `Hệ ${p.series}`}
                    </span>
                  </div>
                  <div className="truncate text-xs font-semibold text-slate-800">
                    {p.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {p.widthMm}×{p.heightMm} • {formatNumber(p.weightPerMeterKg, 2)} kg/m
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={togglingActiveId === p.id}
                    onClick={() => handleToggleProfileActiveInline(p)}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${
                      p.isActive
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                    aria-label={p.isActive ? "Ẩn sản phẩm" : "Hiện sản phẩm"}
                    title={p.isActive ? "Đang hiện — Bấm để ẩn" : "Đang ẩn — Bấm để hiện"}
                  >
                    {p.isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={togglingFeaturedId === p.id}
                    onClick={() => handleToggleFeaturedInline(p)}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${
                      p.isFeatured
                        ? "border-[#BFDBFE] bg-[#E6F0FA] text-[#004C97]"
                        : "border-slate-200 bg-white text-slate-300"
                    }`}
                    aria-label="Nổi bật"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${p.isFeatured ? "fill-[#004C97]" : ""}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditProfile(p)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-[#E6F0FA] hover:text-[#004C97] cursor-pointer"
                    aria-label="Sửa mã nhôm"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">SKU &amp; Tên sản phẩm</th>
                  <th className="px-3 py-3">Hệ / Rãnh</th>
                  <th className="px-3 py-3">Kích thước</th>
                  <th className="px-3 py-3 text-right">Dày / kg/m</th>
                  <th className="px-3 py-3 text-center">Phụ kiện gán</th>
                  <th className="px-3 py-3 text-center">Hiển thị (Kho)</th>
                  <th className="px-3 py-3 text-center">Nổi bật</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProfiles.map((p) => (
                  <tr
                    key={p.id}
                    className={
                      p.isActive
                        ? "hover:bg-slate-50/80"
                        : "bg-red-50/35 hover:bg-red-50/60"
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white p-1">
                          {p.images?.[1] || p.images?.[0] ? (
                            <img
                              src={p.images?.[1] || p.images?.[0]}
                              alt={p.sku}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Layers className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="font-mono font-extrabold text-[#004C97]">
                            {p.sku}{" "}
                            <span className="font-sans font-semibold text-slate-900">
                              — {p.name}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-slate-400">
                            /san-pham/{p.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono">
                      Hệ {p.series} • Rãnh {p.slotWidthMm}mm
                      <div className="text-[11px] text-slate-500">
                        Loại {p.loadGrade}
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono">
                      {p.widthMm}×{p.heightMm} mm
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">
                      <div>{formatNumber(p.wallThicknessMm, 2)} mm</div>
                      <div className="font-bold text-slate-900">
                        {formatNumber(p.weightPerMeterKg, 2)} kg/m
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-mono font-bold text-[#004C97]">
                      {p.accessoryIds.length} PK
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={togglingActiveId === p.id}
                        onClick={() => handleToggleProfileActiveInline(p)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          p.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                        title={
                          p.isActive
                            ? "Đang hiển thị trên web — Bấm để ẩn khi hết kho"
                            : "Đang ẩn (hết kho) — Bấm để mở bán lại"
                        }
                      >
                        {p.isActive ? (
                          <>
                            <Eye className="h-3 w-3" /> Đang hiện
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Đang ẩn
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={togglingFeaturedId === p.id}
                        onClick={() => handleToggleFeaturedInline(p)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          p.isFeatured
                            ? "border-[#BFDBFE] bg-[#E6F0FA] text-[#004C97]"
                            : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600"
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${
                            p.isFeatured ? "fill-[#004C97] text-[#004C97]" : ""
                          }`}
                        />
                        {p.isFeatured ? "Nổi bật" : "Thường"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditProfile(p)}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Sửa
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProfile(p.id, p.sku)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ACCESSORIES TABLE */}
      {tab === "accessories" && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">SKU &amp; Tên phụ kiện</th>
                  <th className="px-3 py-3">Nhóm</th>
                  <th className="px-3 py-3">Hệ tương thích</th>
                  <th className="px-3 py-3">Vật liệu / ĐVT</th>
                  <th className="px-3 py-3 text-center">Hiển thị (Kho)</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccessories.map((acc) => (
                  <tr
                    key={acc.id}
                    className={
                      acc.isActive
                        ? "hover:bg-slate-50/80"
                        : "bg-red-50/35 hover:bg-red-50/60"
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono font-extrabold text-[#004C97]">
                        {acc.sku}
                      </div>
                      <div className="font-semibold text-slate-900">
                        {acc.name}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      {ACCESSORY_CATEGORY_MAP.get(acc.category) || acc.category}
                    </td>
                    <td className="px-3 py-3 font-mono">
                      Hệ {acc.compatibleSeries.join(", ")}
                      {acc.compatibleSlotWidthMm
                        ? ` (Rãnh ${acc.compatibleSlotWidthMm}mm)`
                        : ""}
                    </td>
                    <td className="px-3 py-3">
                      <div>{acc.material}</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        ĐVT: {acc.unit}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        disabled={togglingActiveId === acc.id}
                        onClick={() => handleToggleAccessoryActiveInline(acc)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                          acc.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                        }`}
                        title={
                          acc.isActive
                            ? "Đang hiển thị — Bấm để ẩn khi hết kho"
                            : "Đang ẩn — Bấm để hiển thị lại"
                        }
                      >
                        {acc.isActive ? (
                          <>
                            <Eye className="h-3 w-3" /> Đang hiện
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Đang ẩn
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditAccessory(acc)}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Sửa
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAccessory(acc.id, acc.sku)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROFILE CREATE / EDIT MODAL */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-0 sm:p-4">
          <form
            onSubmit={handleSaveProfile}
            className="flex h-[100dvh] w-full max-w-4xl flex-col overflow-hidden rounded-none border border-slate-300 bg-white shadow-2xl sm:h-auto sm:max-h-[92vh] sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#002F6C] px-5 py-4 text-white">
              <h2 className="text-sm font-extrabold">
                {editingProfileId
                  ? `Chỉnh sửa mã nhôm: ${profileForm.sku}`
                  : "Thêm Mã Nhôm Định Hình Mới"}
              </h2>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="rounded-lg p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Mã SKU *
                  </label>
                  <Input
                    required
                    value={profileForm.sku}
                    onChange={(e) => {
                      const sku = e.target.value;
                      setProfileForm((prev) => ({
                        ...prev,
                        sku,
                        slug: editingProfileId
                          ? prev.slug
                          : slugify(`nhom-dinh-hinh-${sku}`),
                        name: editingProfileId
                          ? prev.name
                          : `Nhôm Định Hình ${sku}`,
                      }));
                    }}
                    placeholder="VD: 30x30B"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Tên hiển thị *
                  </label>
                  <Input
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    URL Slug *
                  </label>
                  <Input
                    required
                    value={profileForm.slug}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, slug: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Hệ nhôm
                  </label>
                  <select
                    value={profileForm.series}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, series: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    {SERIES_LIST.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Tải trọng
                  </label>
                  <select
                    value={profileForm.loadGrade}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        loadGrade: e.target.value,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    {LOAD_GRADES.map((g) => (
                      <option key={g.code} value={g.code}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Rãnh T (mm)
                  </label>
                  <select
                    value={profileForm.slotWidthMm}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        slotWidthMm: Number(e.target.value),
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value={0}>Chuyên dụng (Không rãnh T)</option>
                    {SLOT_WIDTHS.map((s) => (
                      <option key={s} value={s}>
                        {s} mm
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Trọng lượng (kg/m)
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    required
                    value={profileForm.weightPerMeterKg}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        weightPerMeterKg: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Rộng W (mm)
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    required
                    value={profileForm.widthMm}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        widthMm: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Cao H (mm)
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    required
                    value={profileForm.heightMm}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        heightMm: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Dày vách (mm)
                  </label>
                  <Input
                    type="number"
                    step="0.05"
                    required
                    value={profileForm.wallThicknessMm}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        wallThicknessMm: Number(e.target.value),
                      }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Hợp kim
                  </label>
                  <Input
                    value={profileForm.alloy}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, alloy: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Media & CAD Upload with Live Thumbnails */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Ảnh chính (URL / Upload)
                  </label>
                  <div className="flex gap-1.5">
                    <Input
                      value={profileForm.images[0] || ""}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          images: e.target.value
                            ? [e.target.value, ...p.images.slice(1)]
                            : [],
                        }))
                      }
                      placeholder="/images/profiles/..."
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-2.5 hover:bg-slate-100">
                      <Upload className="h-4 w-4 text-[#004C97]" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleUploadAsset(f, "profiles");
                          if (url) {
                            setProfileForm((p) => ({
                              ...p,
                              images: [url, ...p.images.slice(1)],
                            }));
                          }
                        }}
                      />
                    </label>
                  </div>
                  {profileForm.images[0] && (
                    <div className="mt-2 flex h-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1">
                      <img
                        src={profileForm.images[0]}
                        alt="Preview"
                        className="max-h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Bản vẽ mặt cắt
                  </label>
                  <div className="flex gap-1.5">
                    <Input
                      value={profileForm.crossSectionImage || ""}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          crossSectionImage: e.target.value,
                        }))
                      }
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-2.5 hover:bg-slate-100">
                      <Upload className="h-4 w-4 text-[#004C97]" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleUploadAsset(f, "profiles");
                          if (url) {
                            setProfileForm((p) => ({
                              ...p,
                              crossSectionImage: url,
                            }));
                          }
                        }}
                      />
                    </label>
                  </div>
                  {profileForm.crossSectionImage && (
                    <div className="mt-2 flex h-16 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-1">
                      <img
                        src={profileForm.crossSectionImage}
                        alt="Cross section preview"
                        className="max-h-full object-contain"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    File CAD (.dwg / .step / .pdf)
                  </label>
                  <div className="flex gap-1.5">
                    <Input
                      value={profileForm.cadFileUrl || ""}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          cadFileUrl: e.target.value,
                        }))
                      }
                      placeholder="URL file CAD..."
                    />
                    <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-2.5 hover:bg-slate-100">
                      <Upload className="h-4 w-4 text-[#004C97]" />
                      <input
                        type="file"
                        accept=".dwg,.dxf,.step,.stp,.pdf,.zip"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = await handleUploadAsset(f, "cad");
                          if (url) {
                            setProfileForm((p) => ({ ...p, cadFileUrl: url }));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Mô tả ứng dụng kỹ thuật
                </label>
                <textarea
                  rows={2}
                  value={profileForm.description || ""}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={profileForm.isActive}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        isActive: e.target.checked,
                      }))
                    }
                  />
                  Hiển thị trên website (bỏ tích để ẩn khi hết kho)
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={profileForm.isFeatured}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        isFeatured: e.target.checked,
                      }))
                    }
                  />
                  Hiển thị trong nhóm sản phẩm nổi bật trên Trang chủ
                </label>
              </div>

              {/* SEO Metadata & Live Google SERP Preview */}
              {(() => {
                const titleVal = profileForm.metaTitle || "";
                const descVal = profileForm.metaDescription || "";
                const previewTitle =
                  titleVal.trim() ||
                  `${profileForm.name || `Nhôm Định Hình ${profileForm.sku || "SKU"}`} | TTI Việt Nam`;
                const previewDesc =
                  descVal.trim() ||
                  profileForm.description?.trim() ||
                  `${profileForm.name || "Nhôm định hình"} hợp kim ${profileForm.alloy || "6063-T5"}, cắt lẻ ±0.5mm tại TTI Việt Nam.`;
                const previewSlug =
                  profileForm.slug ||
                  slugify(`nhom-dinh-hinh-${profileForm.sku || "sku"}`);

                const titleLen = titleVal.trim().length;
                const descLen = descVal.trim().length;
                const titleBadge =
                  titleLen === 0
                    ? { label: "Chưa nhập (dùng mặc định)", cls: "bg-slate-100 text-slate-600" }
                    : titleLen >= 45 && titleLen <= 60
                    ? { label: `${titleLen}/60 ký tự • Chuẩn Google`, cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" }
                    : titleLen > 60
                    ? { label: `${titleLen}/60 ký tự • Hơi dài`, cls: "bg-amber-50 text-amber-700 border border-amber-200" }
                    : { label: `${titleLen}/60 ký tự • Hơi ngắn`, cls: "bg-sky-50 text-sky-700 border border-sky-200" };

                const descBadge =
                  descLen === 0
                    ? { label: "Chưa nhập (dùng mặc định)", cls: "bg-slate-100 text-slate-600" }
                    : descLen >= 120 && descLen <= 160
                    ? { label: `${descLen}/160 ký tự • Chuẩn Google`, cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" }
                    : descLen > 160
                    ? { label: `${descLen}/160 ký tự • Có thể bị cắt`, cls: "bg-amber-50 text-amber-700 border border-amber-200" }
                    : { label: `${descLen}/160 ký tự • Hơi ngắn`, cls: "bg-sky-50 text-sky-700 border border-sky-200" };

                return (
                  <div className="rounded-xl border border-[#C6DCF4] bg-[#F8FAFD] p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 font-extrabold text-[#002F6C]">
                        <Globe className="h-4 w-4 text-[#004C97]" />
                        Tối ưu SEO Google &amp; Xem trước kết quả (SERP)
                      </div>
                      <button
                        type="button"
                        onClick={handleAutoGenerateSeo}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#E6F0FA] px-3 py-1 text-[11px] font-bold text-[#004C97] hover:bg-[#DBEAFE] cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Tự sinh Meta SEO chuẩn
                      </button>
                    </div>

                    {/* Google SERP Preview Card */}
                    <div className="rounded-lg border border-slate-200 bg-white p-3.5 shadow-2xs">
                      <div className="flex items-center gap-2 text-[11px] text-slate-600">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#002F6C] font-mono text-[9px] font-bold text-white">
                          TTI
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-800">
                            TTI Việt Nam — Nhôm Định Hình Công Nghiệp
                          </div>
                          <div className="truncate font-mono text-[10px] text-slate-500">
                            nhomdinhhinh.ttivietnam.vn › san-pham › {previewSlug}
                          </div>
                        </div>
                      </div>
                      <div className="mt-1.5 line-clamp-1 text-[15px] font-medium text-[#1A0DAB]">
                        {previewTitle}
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4D5156]">
                        {previewDesc}
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                          <label className="font-bold text-slate-700">
                            Meta Title (Tiêu đề SEO Google)
                          </label>
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${titleBadge.cls}`}
                          >
                            {titleBadge.label}
                          </span>
                        </div>
                        <Input
                          value={titleVal}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              metaTitle: e.target.value,
                            }))
                          }
                          placeholder="VD: Nhôm Định Hình 40x40B Rãnh 8mm 6063-T5 | TTI Việt Nam"
                        />
                      </div>

                      <div>
                        <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                          <label className="font-bold text-slate-700">
                            Meta Description (Mô tả hiển thị trên Google)
                          </label>
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${descBadge.cls}`}
                          >
                            {descBadge.label}
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={descVal}
                          onChange={(e) =>
                            setProfileForm((p) => ({
                              ...p,
                              metaDescription: e.target.value,
                            }))
                          }
                          placeholder="Khuyến nghị 120–160 ký tự gồm mã SKU, rãnh, dày vách, kg/m và dịch vụ cắt lẻ TTI Việt Nam..."
                          className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs focus:border-[#004C97] focus:outline-none focus:ring-2 focus:ring-[#004C97]/15"
                        />
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* N-N Compatible Accessories Assignment + Auto-Assign Button */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-slate-900">
                    Gán Phụ Kiện Tương Thích ({profileForm.accessoryIds.length} đã
                    chọn)
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoAssignAccessories}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFDBFE] bg-[#E6F0FA] px-3 py-1 text-[11px] font-bold text-[#004C97] hover:bg-[#DBEAFE] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Tự động gán phụ kiện Hệ {profileForm.series} / Rãnh{" "}
                    {profileForm.slotWidthMm}mm
                  </button>
                </div>
                <div className="grid max-h-44 gap-2 overflow-y-auto sm:grid-cols-2">
                  {accessories.map((acc) => {
                    const checked = profileForm.accessoryIds.includes(acc.id);
                    return (
                      <label
                        key={acc.id}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-xs ${
                          checked
                            ? "border-[#004C97] bg-[#E6F0FA]/60 text-slate-900"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProfileAccessory(acc.id)}
                        />
                        <span className="font-mono font-bold text-[#004C97]">
                          {acc.sku}
                        </span>
                        <span className="truncate">{acc.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              {uploadingField && (
                <span className="mr-auto text-xs font-semibold text-[#004C97]">
                  Đang tải tệp tin lên...
                </span>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setProfileModalOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={saving}>
                <Check className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Lưu mã nhôm"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* ACCESSORY CREATE / EDIT MODAL */}
      {accModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-0 sm:p-4">
          <form
            onSubmit={handleSaveAccessory}
            className="flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden rounded-none border border-slate-300 bg-white shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#002F6C] px-5 py-4 text-white">
              <h2 className="text-sm font-extrabold">
                {editingAccId
                  ? `Chỉnh sửa phụ kiện: ${accForm.sku}`
                  : "Thêm Phụ Kiện Lắp Ráp Mới"}
              </h2>
              <button
                type="button"
                onClick={() => setAccModalOpen(false)}
                className="rounded-lg p-1 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Mã SKU *
                  </label>
                  <Input
                    required
                    value={accForm.sku}
                    onChange={(e) =>
                      setAccForm((a) => ({ ...a, sku: e.target.value }))
                    }
                    placeholder="VD: KG-3030"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Tên phụ kiện *
                  </label>
                  <Input
                    required
                    value={accForm.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setAccForm((a) => ({
                        ...a,
                        name,
                        slug: editingAccId ? a.slug : slugify(name),
                      }));
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Nhóm phụ kiện
                  </label>
                  <select
                    value={accForm.category}
                    onChange={(e) =>
                      setAccForm((a) => ({ ...a, category: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    {ACCESSORY_CATEGORIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Rãnh tương thích
                  </label>
                  <select
                    value={accForm.compatibleSlotWidthMm ?? ""}
                    onChange={(e) =>
                      setAccForm((a) => ({
                        ...a,
                        compatibleSlotWidthMm: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value="">Tất cả / Không cố định</option>
                    {SLOT_WIDTHS.map((s) => (
                      <option key={s} value={s}>
                        Rãnh {s}mm
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">
                    Đơn vị tính
                  </label>
                  <select
                    value={accForm.unit}
                    onChange={(e) =>
                      setAccForm((a) => ({ ...a, unit: e.target.value }))
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                  >
                    <option value="Cái">Cái</option>
                    <option value="Bộ">Bộ</option>
                    <option value="Mét">Mét</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Vật liệu chế tạo *
                </label>
                <Input
                  required
                  value={accForm.material}
                  onChange={(e) =>
                    setAccForm((a) => ({ ...a, material: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1.5 block font-bold text-slate-700">
                  Hệ nhôm tương thích
                </label>
                <div className="flex flex-wrap gap-2">
                  {SERIES_LIST.map((s) => {
                    const checked = accForm.compatibleSeries.includes(s.code);
                    return (
                      <button
                        key={s.code}
                        type="button"
                        onClick={() => toggleAccSeries(s.code)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
                          checked
                            ? "border-[#004C97] bg-[#004C97] text-white"
                            : "border-slate-300 bg-white text-slate-700"
                        }`}
                      >
                        Hệ {s.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Ảnh minh họa (URL / Upload)
                </label>
                <div className="flex gap-1.5">
                  <Input
                    value={accForm.image || ""}
                    onChange={(e) =>
                      setAccForm((a) => ({ ...a, image: e.target.value }))
                    }
                  />
                  <label className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-2.5 hover:bg-slate-100">
                    <Upload className="h-4 w-4 text-[#004C97]" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await handleUploadAsset(f, "accessories");
                        if (url) setAccForm((a) => ({ ...a, image: url }));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Mô tả kỹ thuật
                </label>
                <textarea
                  rows={2}
                  value={accForm.description || ""}
                  onChange={(e) =>
                    setAccForm((a) => ({ ...a, description: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={accForm.isActive}
                  onChange={(e) =>
                    setAccForm((a) => ({ ...a, isActive: e.target.checked }))
                  }
                />
                Hiển thị phụ kiện trên website (bỏ tích để tạm ẩn khi hết kho)
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAccModalOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" variant="cta" disabled={saving}>
                <Check className="h-4 w-4" />
                {saving ? "Đang lưu..." : "Lưu phụ kiện"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
