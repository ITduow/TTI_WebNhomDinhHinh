"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  ExternalLink,
  X,
  Save,
  BookOpen,
} from "lucide-react";
import {
  ARTICLE_CATEGORIES,
  ARTICLE_CATEGORY_MAP,
} from "@/components/knowledge/ArticleContentRenderer";

export interface AdminArticleRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string | null;
  relatedSkus: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  readingMinutes: number;
  isPublished: boolean;
  publishedAt: string;
  updatedAt: string;
}

interface ArticleFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  coverImage: string;
  relatedSkusText: string;
  metaTitle: string;
  metaDescription: string;
  readingMinutes: number;
  isPublished: boolean;
}

const EMPTY_FORM: ArticleFormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "## Mở đầu\n\nViết nội dung phân tích kỹ thuật tại đây...\n\n## Thông số cần lưu ý\n\n- Điểm 1\n- Điểm 2",
  category: "ky-thuat",
  coverImage: "/images/factory/tti-racks-stock.jpg",
  relatedSkusText: "30x30B, 40x40B",
  metaTitle: "",
  metaDescription: "",
  readingMinutes: 5,
  isPublished: true,
};

export function ArticlesManagerClient({
  initialArticles,
  availableSkus,
}: {
  initialArticles: AdminArticleRecord[];
  availableSkus: string[];
}) {
  const [articles, setArticles] = useState<AdminArticleRecord[]>(initialArticles);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ArticleFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (art: AdminArticleRecord) => {
    setEditingId(art.id);
    setForm({
      title: art.title,
      slug: art.slug,
      excerpt: art.excerpt,
      content: art.content,
      category: art.category,
      coverImage: art.coverImage || "/images/factory/tti-racks-stock.jpg",
      relatedSkusText: art.relatedSkus.join(", "),
      metaTitle: art.metaTitle || "",
      metaDescription: art.metaDescription || "",
      readingMinutes: art.readingMinutes || 5,
      isPublished: art.isPublished,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const relatedSkus = form.relatedSkusText
        .split(/[,;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        title: form.title,
        slug: form.slug || undefined,
        excerpt: form.excerpt,
        content: form.content,
        category: form.category,
        coverImage: form.coverImage || null,
        relatedSkus,
        metaTitle: form.metaTitle || null,
        metaDescription: form.metaDescription || null,
        readingMinutes: Number(form.readingMinutes) || 5,
        isPublished: form.isPublished,
      };

      const url = editingId
        ? `/api/admin/articles/${editingId}`
        : "/api/admin/articles";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Không thể lưu bài viết.");
        return;
      }

      const saved: AdminArticleRecord = json.data;
      if (editingId) {
        setArticles((prev) => prev.map((a) => (a.id === saved.id ? saved : a)));
      } else {
        setArticles((prev) => [saved, ...prev]);
      }
      setModalOpen(false);
    } catch {
      setError("Lỗi kết nối máy chủ khi lưu bài viết.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (art: AdminArticleRecord) => {
    const res = await fetch(`/api/admin/articles/${art.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !art.isPublished }),
    });
    if (res.ok) {
      const { data } = await res.json();
      setArticles((prev) => prev.map((a) => (a.id === art.id ? data : a)));
    }
  };

  const handleDelete = async (art: AdminArticleRecord) => {
    if (!confirm(`Xóa vĩnh viễn bài viết "${art.title}"?`)) return;
    const res = await fetch(`/api/admin/articles/${art.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== art.id));
    }
  };

  const previewTitle = form.metaTitle.trim() || form.title.trim() || "Tiêu đề bài viết kỹ thuật TTI";
  const previewDesc =
    form.metaDescription.trim() || form.excerpt.trim() || "Mô tả ngắn hiển thị trên kết quả tìm kiếm Google...";

  return (
    <div className="space-y-5">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FB] text-[#004C97]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              Tổng cộng {articles.length} bài viết ({articles.filter((a) => a.isPublished).length} đang công khai)
            </div>
            <div className="text-xs text-slate-500">
              Mỗi bài viết công khai tự động cập nhật vào <code>sitemap.xml</code> và gắn Schema <code>Article</code>.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/kien-thuc"
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Xem trang /kien-thuc
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#004C97] px-3.5 text-xs font-bold text-white hover:bg-[#002F6C] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Viết bài SEO mới
          </button>
        </div>
      </div>

      {/* Articles Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Tiêu đề &amp; Đường dẫn URL</th>
              <th className="px-3 py-3">Chuyên mục</th>
              <th className="px-3 py-3">Mã nhôm liên kết</th>
              <th className="px-3 py-3 text-center">Trạng thái</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {articles.map((art) => (
              <tr key={art.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{art.title}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#004C97]">
                    /kien-thuc/{art.slug}
                  </div>
                </td>
                <td className="px-3 py-3">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {ARTICLE_CATEGORY_MAP.get(art.category) || art.category}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1">
                    {art.relatedSkus.slice(0, 4).map((sku) => (
                      <span
                        key={sku}
                        className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#002F6C]"
                      >
                        {sku}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-3 text-center">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(art)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      art.isPublished
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}
                  >
                    {art.isPublished ? (
                      <>
                        <Eye className="h-3 w-3" /> Đang hiện
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Bản nháp
                      </>
                    )}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Link
                      href={`/kien-thuc/${art.slug}`}
                      target="_blank"
                      title="Xem bài viết"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#004C97]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEdit(art)}
                      title="Chỉnh sửa"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#004C97] cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(art)}
                      title="Xóa bài viết"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#002F6C] px-5 py-3.5 text-white">
              <div className="text-sm font-extrabold">
                {editingId ? "Chỉnh sửa bài viết SEO" : "Viết bài kỹ thuật chuẩn SEO mới"}
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-5 space-y-4 text-xs"
            >
              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-8">
                  <label className="mb-1 block font-bold text-slate-700">
                    Tiêu đề bài viết (H1) *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-300 px-3 text-sm font-semibold"
                    placeholder="VD: So sánh nhôm định hình 40x40B và 40x40H cho khung máy CNC"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1 block font-bold text-slate-700">
                    Chuyên mục
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold"
                  >
                    {ARTICLE_CATEGORIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label className="mb-1 block font-bold text-slate-700">
                    URL Slug (để trống tự tạo từ tiêu đề)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs"
                    placeholder="so-sanh-nhom-40x40b-va-40x40h"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="mb-1 block font-bold text-slate-700">
                    Ảnh bìa (đường dẫn ảnh trong /images/...)
                  </label>
                  <input
                    type="text"
                    value={form.coverImage}
                    onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                    className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-bold text-slate-700">
                    Phút đọc
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={form.readingMinutes}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        readingMinutes: Math.max(1, Number(e.target.value) || 5),
                      })
                    }
                    className="h-9 w-full rounded-lg border border-slate-300 px-2.5 font-mono text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Mô tả tóm tắt (Excerpt) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Mã nhôm liên kết hiển thị cuối bài (cách nhau bằng dấu phẩy — gợi ý: {availableSkus.slice(0, 6).join(", ")}...)
                </label>
                <input
                  type="text"
                  value={form.relatedSkusText}
                  onChange={(e) =>
                    setForm({ ...form, relatedSkusText: e.target.value })
                  }
                  className="h-9 w-full rounded-lg border border-slate-300 px-3 font-mono text-xs"
                  placeholder="30x30B, 40x40B, 40x80H"
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Nội dung Markdown (Hỗ trợ <code>## Tiêu đề H2</code>, <code>### H3</code>, <code>| Bảng |</code>, <code>[Link](/san-pham/...)</code>) *
                </label>
                <textarea
                  rows={11}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 p-3 font-mono text-xs leading-relaxed"
                />
              </div>

              {/* SEO Meta & Live Google SERP Preview */}
              <div className="rounded-xl border border-[#C6DCF4] bg-[#F4F8FC] p-4 space-y-3">
                <div className="text-xs font-extrabold text-[#002F6C]">
                  Tối ưu Meta SEO &amp; Xem trước Google Search
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between">
                      <label className="font-bold text-slate-700">Meta Title</label>
                      <span className="font-mono text-[10px] text-slate-500">
                        {previewTitle.length}/60 ký tự
                      </span>
                    </div>
                    <input
                      type="text"
                      value={form.metaTitle}
                      onChange={(e) =>
                        setForm({ ...form, metaTitle: e.target.value })
                      }
                      placeholder="Để trống sẽ tự dùng Tiêu đề bài viết"
                      className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between">
                      <label className="font-bold text-slate-700">Meta Description</label>
                      <span className="font-mono text-[10px] text-slate-500">
                        {previewDesc.length}/160 ký tự
                      </span>
                    </div>
                    <input
                      type="text"
                      value={form.metaDescription}
                      onChange={(e) =>
                        setForm({ ...form, metaDescription: e.target.value })
                      }
                      placeholder="Để trống sẽ tự dùng Mô tả tóm tắt"
                      className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
                    />
                  </div>
                </div>

                {/* Google SERP Preview Box */}
                <div className="rounded-lg border border-slate-200 bg-white p-3">
                  <div className="text-[11px] text-slate-600">
                    https://ttivn.com.vn › kien-thuc › {form.slug || "url-bai-viet"}
                  </div>
                  <div className="mt-0.5 text-sm font-semibold text-[#1A0DAB] line-clamp-1">
                    {previewTitle}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                    {previewDesc}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) =>
                      setForm({ ...form, isPublished: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#004C97]"
                  />
                  Công khai bài viết trên website &amp; đưa vào sitemap.xml
                </label>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-4 font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#004C97] px-4 font-bold text-white hover:bg-[#002F6C] disabled:opacity-60 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Đang lưu..." : "Lưu bài viết"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
