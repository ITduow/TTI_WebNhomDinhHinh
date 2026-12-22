export const COMPANY_INFO = {
  name: "CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM",
  shortName: "TTI VIỆT NAM",
  taxCode: "3603753506",
  address:
    "Số 29, Tổ 23, Khu Phố Ông Hường, Phường Trảng Dài, TP. Biên Hòa, Đồng Nai, Việt Nam",
  hotlines: [
    {
      label: "Mrs. Châu",
      phone: "0879 176 529",
      tel: "0879176529",
      zaloUrl: "https://zalo.me/0879176529",
    },
    {
      label: "Mrs. Trầm",
      phone: "0905 107 529",
      tel: "0905107529",
      zaloUrl: "https://zalo.me/0905107529",
    },
  ],
  quoteEmail: "tiptopindustrials@gmail.com",
  invoiceEmail: "hoadondientutti018@gmail.com",
  workingHours: "Thứ 2 – Thứ 7: 08:00 – 17:00 (Chủ nhật nghỉ)",
  googleMapsUrl: "https://maps.app.goo.gl/RqfEAt9ctyRJmpZU6",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=11.0055704,106.8726042+(C%C3%94NG+TY+TNHH+C%C3%94NG+NGHI%E1%BB%86P+TTI+VI%E1%BB%86T+NAM)&hl=vi&z=17&output=embed",
  plusCode: "2V4F+62 Biên Hòa, Đồng Nai",
  geo: {
    lat: 11.0055704,
    lng: 106.8726042,
  },
} as const;

export interface FactoryPhotoItem {
  id: string;
  src: string;
  title: string;
  caption: string;
  category: "kho-xuong" | "dong-goi-po" | "gia-cong-khung";
}

export const FACTORY_GALLERY_PHOTOS: FactoryPhotoItem[] = [
  {
    id: "warehouse-wide",
    src: "/images/factory/tti-warehouse-wide.jpg",
    title: "Toàn cảnh Kho xưởng TTI tại Biên Hòa",
    caption:
      "Không gian xưởng nền epoxy xanh sạch sẽ, máy cưa bàn trượt CNAS DW90, kệ chứa nhôm định hình và xe nâng tay bốc xếp.",
    category: "kho-xuong",
  },
  {
    id: "pallet-bundles",
    src: "/images/factory/tti-pallet-bundles.jpg",
    title: "Bó nhôm 60x60B & 40x40 cắt chính xác theo PO",
    caption:
      "Nhôm định hình cắt lẻ theo kích thước bản vẽ, quấn màng PE bảo vệ bề mặt anode và ghi rõ mã PO, quy cách từng bó.",
    category: "dong-goi-po",
  },
  {
    id: "assembled-frame",
    src: "/images/factory/tti-assembled-frame.jpg",
    title: "Khung máy công nghiệp lắp ráp thực tế",
    caption:
      "Kết cấu khung máy tải nặng lắp ghép bằng nhôm định hình và ke bản mã gia cố ngay tại xưởng TTI Việt Nam.",
    category: "gia-cong-khung",
  },
  {
    id: "racks-stock",
    src: "/images/factory/tti-racks-stock.jpg",
    title: "Hệ thống giá kệ lưu kho cây nguyên 6m",
    caption:
      "Sẵn kho số lượng lớn các hệ nhôm phổ biến 20, 30, 40, 45, 60, 80 đáp ứng đơn hàng gấp cho nhà máy KCN.",
    category: "kho-xuong",
  },
  {
    id: "bundles-4080b",
    src: "/images/factory/tti-bundles-4080b.jpg",
    title: "Kiện nhôm nguyên bó bọc giấy bảo vệ (4080B)",
    caption:
      "Nhôm 6063-T5 nguyên kiện đóng gói chống xước bề mặt trong quá trình lưu kho và vận chuyển đường dài.",
    category: "kho-xuong",
  },
  {
    id: "floor-wrapped",
    src: "/images/factory/tti-floor-wrapped-profiles.jpg",
    title: "Tập kết đơn nhôm cắt theo quy cách trên pallet",
    caption:
      "Phân loại gọn gàng từng nhóm kích thước trên pallet nhựa trước khi bàn giao xe tải giao KCN.",
    category: "dong-goi-po",
  },
  {
    id: "pallet-packed",
    src: "/images/factory/tti-pallet-packed-cuts.jpg",
    title: "Kiện hàng nhôm cắt quấn màng co sẵn sàng xuất kho",
    caption:
      "Đóng gói chắc chắn bằng màng PE và băng keo niêm phong, đảm bảo không móp méo đầu thanh khi vận chuyển.",
    category: "dong-goi-po",
  },
  {
    id: "custom-cut-pallet",
    src: "/images/factory/tti-custom-cut-pallet.jpg",
    title: "Đơn hàng cắt lẻ nhiều quy cách giao xưởng cơ khí",
    caption:
      "Hỗ trợ cắt lẻ từ vài đoạn đến hàng nghìn đoạn theo bảng cắt Excel khách hàng gửi.",
    category: "dong-goi-po",
  },
  {
    id: "bandsaw-cutting",
    src: "/images/factory/tti-bandsaw-cutting.jpg",
    title: "Gia công cắt nhôm trên máy cưa chuyên dụng",
    caption:
      "Đường cắt vuông góc, hạn chế ba-via, đáp ứng yêu cầu lắp ráp chính xác khung máy tự động hóa.",
    category: "gia-cong-khung",
  },
  {
    id: "qc-measure",
    src: "/images/factory/tti-qc-measure.jpg",
    title: "Kiểm soát dung sai kích thước trực tiếp tại máy",
    caption:
      "Kỹ thuật viên kiểm tra lại chiều dài từng loạt cắt trước khi đóng gói và bàn giao khách hàng.",
    category: "gia-cong-khung",
  },
  {
    id: "circular-saw",
    src: "/images/factory/tti-circular-saw.jpg",
    title: "Cắt tấm nhựa kỹ thuật & phụ trợ khung bảo vệ",
    caption:
      "Hỗ trợ cắt tấm mica / nhựa kỹ thuật đi kèm khung nhôm định hình cho buồng bảo vệ máy và bàn thao tác.",
    category: "gia-cong-khung",
  },
  {
    id: "cross-section-hand",
    src: "/images/factory/tti-cross-section-hand.jpg",
    title: "Kiểm tra thực tế độ dày & mặt cắt nhôm 6063-T5",
    caption:
      "Mặt cắt sắc nét, lớp anode mờ bạc đồng đều, rãnh T chuẩn lắp khít con trượt bi và ke góc.",
    category: "kho-xuong",
  },
  {
    id: "sliding-nuts",
    src: "/images/factory/tti-sliding-nuts-nv30.jpg",
    title: "Phụ kiện con trượt rãnh T (NV-30-M5) sẵn kho",
    caption:
      "Phụ kiện lắp ráp đóng gói chuẩn xác theo túi giúp bộ phận lắp ráp dễ kiểm đếm và thi công nhanh.",
    category: "gia-cong-khung",
  },
  {
    id: "rack-4080b-label",
    src: "/images/factory/tti-rack-4080b-label.jpg",
    title: "Phân khu kiện nhôm định hình 4080B có nhãn mã",
    caption:
      "Quản lý tồn kho theo từng mã tiết diện rõ ràng giúp truy xuất và xuất hàng nhanh chóng.",
    category: "kho-xuong",
  },
];

export const SERIES_LIST = [
  {
    code: "15",
    slug: "he-15",
    label: "Hệ 15",
    title: "Nhôm Định Hình Hệ 15",
    slotLabel: "Rãnh 6mm",
    summary: "Biên dạng mỏng 10x30, 14x25, 15x30, 15x60 cho nẹp khung nhẹ, gá cảm biến, dẫn hướng.",
    skusPreview: ["10x30", "14x25", "15x30", "15x60"],
  },
  {
    code: "20",
    slug: "he-20",
    label: "Hệ 20",
    title: "Nhôm Định Hình Hệ 20",
    slotLabel: "Rãnh 6mm",
    summary: "Tiết diện nhỏ gọn 20x20, 20x20B, 20x35, 20x40A/B/C, 20x60 cho khung bảo vệ, jig đo kiểm.",
    skusPreview: ["20x20", "20x20B", "20x35", "20x40B", "20x60"],
  },
  {
    code: "30",
    slug: "he-30",
    label: "Hệ 30",
    title: "Nhôm Định Hình Hệ 30",
    slotLabel: "Rãnh 8mm",
    summary: "Đầy đủ dòng 30x30A/AB/B/G/L/H, 30x60, 30x90B, 30x120B cho bàn thao tác và phòng sạch.",
    skusPreview: ["30x30A", "30x30B", "30x30H1.8", "30x60B", "30x90B", "30x120B"],
  },
  {
    code: "40",
    slug: "he-40",
    label: "Hệ 40",
    title: "Nhôm Định Hình Hệ 40",
    slotLabel: "Rãnh 8mm",
    summary: "Đầy đủ 40x40, 40x60, 40x80 (A/B/C/D/F/G/H/K/L/HB-3mm), 40x120 cho khung máy tự động.",
    skusPreview: ["40x40", "40x40B", "40x40H", "40x80B", "40x80H", "40x120"],
  },
  {
    code: "45",
    slug: "he-45",
    label: "Hệ 45",
    title: "Nhôm Định Hình Hệ 45",
    slotLabel: "Rãnh 10mm",
    summary: "Chuẩn châu Âu rãnh 10mm, bu-lông M8/M10 cho dây chuyền nhà máy FDI, ô tô.",
    skusPreview: ["45x45"],
  },
  {
    code: "50",
    slug: "he-50",
    label: "Hệ 50",
    title: "Nhôm Định Hình Hệ 50",
    slotLabel: "Rãnh 10mm",
    summary: "Cột đứng 50x50 cứng vững và nhôm băng tải xích chuyên dụng BT-50x55.",
    skusPreview: ["50x50", "BT-50x55"],
  },
  {
    code: "60",
    slug: "he-60",
    label: "Hệ 60",
    title: "Nhôm Định Hình Hệ 60",
    slotLabel: "Rãnh 8mm",
    summary: "Kết cấu chịu tải lớn 60x60, 60x60H, 60x60HB-3mm, 62x62, 60x90B, 60x120B cho băng tải nặng.",
    skusPreview: ["60x60", "60x60B", "60x60HB-3mm", "60x90B", "60x120B"],
  },
  {
    code: "80",
    slug: "he-80",
    label: "Hệ 80",
    title: "Nhôm Định Hình Hệ 80",
    slotLabel: "Rãnh 8mm",
    summary: "Nhôm chịu tải cực nặng 80x80 (H2.0 / H2.5 / H4.0 lên tới 4.89 kg/m) cho chân máy CNC, robot.",
    skusPreview: ["80x80", "80x80H2.0", "80x80H2.5", "80x80H4.0"],
  },
  {
    code: "khac",
    slug: "he-khac",
    label: "Ống / V / Khác",
    title: "Nhôm Ống, Góc V, Máng Điện & Biên Dạng Khác",
    slotLabel: "Chuyên dụng",
    summary: "Nhôm ống D28, nhôm góc V30/V40/V50, máng điện MĐ 25x50 & 40x80, lập là 38x1.6, H15x25, 26x28.",
    skusPreview: ["D28x1.2", "MD-40x80", "V40x3", "V50", "H15x25"],
  },
] as const;

export const SERIES_MAP = new Map<string, (typeof SERIES_LIST)[number]>(
  SERIES_LIST.map((s) => [s.code, s])
);

export const ACCESSORY_CATEGORIES = [
  { code: "con-truot", label: "Con trượt bi / Đai ốc T" },
  { code: "ke-goc", label: "Ke góc nhôm đúc" },
  { code: "nep-ranh", label: "Nẹp che rãnh cao su / PVC" },
  { code: "ban-le", label: "Bản lề cửa nhôm" },
  { code: "nap-bit", label: "Nắp bịt đầu nhôm" },
  { code: "chan-tang-chinh", label: "Chân tăng chỉnh chịu lực" },
] as const;

export const ACCESSORY_CATEGORY_MAP = new Map<string, string>(
  ACCESSORY_CATEGORIES.map((c) => [c.code, c.label])
);

export const LOAD_GRADES = [
  { code: "A", label: "Loại A (Tiêu chuẩn nhẹ)" },
  { code: "AB", label: "Loại AB (Trung bình)" },
  { code: "B", label: "Loại B (Công nghiệp chuẩn)" },
  { code: "H", label: "Loại H / 3mm (Chịu tải nặng)" },
  { code: "F", label: "Loại F (Nhôm hộp kinh tế)" },
  { code: "G", label: "Loại G / K / L (Biên dạng đặc biệt)" },
  { code: "Standard", label: "Tiêu chuẩn (Standard)" },
] as const;

export const SLOT_WIDTHS = [6, 8, 10] as const;

export const QUOTE_STATUS_LABELS: Record<
  string,
  { label: string; badgeClass: string }
> = {
  NEW: {
    label: "Mới tiếp nhận",
    badgeClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  QUOTED: {
    label: "Đã báo giá",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  WON: {
    label: "Đã chốt đơn",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  CANCELLED: {
    label: "Đã hủy",
    badgeClass: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export function resolveSeriesFromSlug(slug: string): string | null {
  const cleaned = slug.toLowerCase().replace(/^he-/, "");
  return SERIES_MAP.has(cleaned) ? cleaned : null;
}
