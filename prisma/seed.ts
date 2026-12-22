import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { EXCEL_NEW_PROFILES, EXCEL_WEIGHT_SYNC } from "./excel-profiles";

const prisma = new PrismaClient();

const PROFILES_SEED = [
  // HỆ 15
  {
    sku: "14x25",
    slug: "nhom-dinh-hinh-14x25",
    name: "Nhôm Định Hình 14x25",
    series: "15",
    loadGrade: "Standard",
    widthMm: 14,
    heightMm: 25,
    slotWidthMm: 6,
    wallThicknessMm: 1.2,
    weightPerMeterKg: 0.42,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/14x25/photo.jpg", "/images/profiles/14x25/section.png"],
    crossSectionImage: "/images/profiles/14x25/drawing.png",
    cadFileUrl: null,
    description:
      "Thanh nhôm định hình biên dạng mỏng 14x25 hệ 15, dùng làm nẹp viền, khung cửa bảo vệ nhẹ, gá cảm biến và bảng thông tin nhà xưởng.",
    metaTitle: "Nhôm Định Hình 14x25 Hệ 15 | Hợp Kim 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Thông số kỹ thuật nhôm định hình 14x25 rãnh 6mm, hợp kim 6063-T5 anode mờ bạc. Hỗ trợ cắt theo quy cách tại Biên Hòa, Đồng Nai.",
    isFeatured: false,
  },
  {
    sku: "15x30",
    slug: "nhom-dinh-hinh-15x30",
    name: "Nhôm Định Hình 15x30",
    series: "15",
    loadGrade: "Standard",
    widthMm: 15,
    heightMm: 30,
    slotWidthMm: 6,
    wallThicknessMm: 1.3,
    weightPerMeterKg: 0.48,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/15x30/photo.png", "/images/profiles/15x30/section.png"],
    crossSectionImage: "/images/profiles/15x30/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình chữ nhật 15x30 nhẹ, cứng vững theo phương đứng, thích hợp cho khung che chắn mica, gá đồ kiểm tra (Jig) và thanh dẫn hướng.",
    metaTitle: "Nhôm Định Hình 15x30 Hệ 15 | Cắt Theo Quy Cách | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 15x30 hợp kim 6063-T5, rãnh 6mm, trọng lượng ~0.48 kg/m. Báo giá nhanh B2B từ TTI Việt Nam.",
    isFeatured: false,
  },

  // HỆ 20
  {
    sku: "20x20",
    slug: "nhom-dinh-hinh-20x20",
    name: "Nhôm Định Hình 20x20",
    series: "20",
    loadGrade: "Standard",
    widthMm: 20,
    heightMm: 20,
    slotWidthMm: 6,
    wallThicknessMm: 1.3,
    weightPerMeterKg: 0.45,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/20x20/photo.png", "/images/profiles/20x20/section.png"],
    crossSectionImage: "/images/profiles/20x20/drawing.png",
    cadFileUrl: null,
    description:
      "Thanh nhôm định hình 20x20 rãnh 6mm phổ biến nhất cho khung máy in 3D, khung bảo vệ laser, bàn thí nghiệm mini và giá đỡ thiết bị điện tử.",
    metaTitle: "Nhôm Định Hình 20x20 Rãnh 6mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 20x20 hệ 20 rãnh 6mm, trọng lượng 0.45 kg/m, hợp kim 6063-T5. Kho hàng sẵn 6m, cắt chính xác tại Đồng Nai.",
    isFeatured: true,
  },
  {
    sku: "20x40",
    slug: "nhom-dinh-hinh-20x40",
    name: "Nhôm Định Hình 20x40",
    series: "20",
    loadGrade: "Standard",
    widthMm: 20,
    heightMm: 40,
    slotWidthMm: 6,
    wallThicknessMm: 1.5,
    weightPerMeterKg: 0.85,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/20x40/photo.png", "/images/profiles/20x40/section.png"],
    crossSectionImage: "/images/profiles/20x40/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 20x40 rãnh 6mm tăng cường độ cứng uốn gấp đôi thanh 20x20, tối ưu cho dầm ngang khung máy tự động tải nhẹ và khung cửa trượt.",
    metaTitle: "Nhôm Định Hình 20x40 Rãnh 6mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Cung cấp nhôm định hình 20x40 hệ 20 rãnh 6mm, 6063-T5 anode mờ bạc, ~0.85 kg/m. Cắt quy cách & gia công khoan taro theo bản vẽ.",
    isFeatured: false,
  },
  {
    sku: "20x60",
    slug: "nhom-dinh-hinh-20x60",
    name: "Nhôm Định Hình 20x60",
    series: "20",
    loadGrade: "Standard",
    widthMm: 20,
    heightMm: 60,
    slotWidthMm: 6,
    wallThicknessMm: 1.5,
    weightPerMeterKg: 1.25,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/20x40/photo.png", "/images/profiles/20x40/section.png"],
    crossSectionImage: "/images/profiles/20x40/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 20x60 hệ 20 với 3 rãnh song song trên mặt rộng, thích hợp làm ray trượt, máng gá băng tải mini và vách ngăn công nghiệp.",
    metaTitle: "Nhôm Định Hình 20x60 Rãnh 6mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 20x60 hệ 20 rãnh 6mm, hợp kim 6063-T5, trọng lượng 1.25 kg/m. Đặt cắt số lượng lớn giá xưởng tại TTI Việt Nam.",
    isFeatured: false,
  },

  // HỆ 30
  {
    sku: "30x30A",
    slug: "nhom-dinh-hinh-30x30a",
    name: "Nhôm Định Hình 30x30A",
    series: "30",
    loadGrade: "A",
    widthMm: 30,
    heightMm: 30,
    slotWidthMm: 8,
    wallThicknessMm: 1.3,
    weightPerMeterKg: 0.68,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x30a/photo.png", "/images/profiles/30x30a/section.png"],
    crossSectionImage: "/images/profiles/30x30a/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x30A dòng tải nhẹ tiết kiệm chi phí, phù hợp bàn thao tác đóng gói điện tử, khung vách ngăn phòng sạch và giá kệ trưng bày.",
    metaTitle: "Nhôm Định Hình 30x30A Hệ 30 Rãnh 8mm | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x30A rãnh 8mm, dày 1.3mm, trọng lượng 0.68 kg/m, hợp kim 6063-T5. Tối ưu ngân sách cho bàn thao tác công nghiệp.",
    isFeatured: false,
  },
  {
    sku: "30x30AB",
    slug: "nhom-dinh-hinh-30x30ab",
    name: "Nhôm Định Hình 30x30AB",
    series: "30",
    loadGrade: "AB",
    widthMm: 30,
    heightMm: 30,
    slotWidthMm: 8,
    wallThicknessMm: 1.5,
    weightPerMeterKg: 0.74,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x30ab/photo.png", "/images/profiles/30x30ab/section.png"],
    crossSectionImage: "/images/profiles/30x30ab/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x30AB cân bằng giữa độ cứng và giá thành, vách dày 1.5mm chuyên dùng cho khung bàn thao tác công nhân và giá để khay linh kiện.",
    metaTitle: "Nhôm Định Hình 30x30AB Hệ 30 Rãnh 8mm | TTI Việt Nam",
    metaDescription:
      "Thông số kỹ thuật nhôm định hình 30x30AB dày 1.5mm, ~0.74 kg/m, rãnh 8mm, hợp kim 6063-T5. Báo giá cắt quy cách tại TTI Việt Nam.",
    isFeatured: false,
  },
  {
    sku: "30x30B",
    slug: "nhom-dinh-hinh-30x30b",
    name: "Nhôm Định Hình 30x30B",
    series: "30",
    loadGrade: "B",
    widthMm: 30,
    heightMm: 30,
    slotWidthMm: 8,
    wallThicknessMm: 1.8,
    weightPerMeterKg: 0.8,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x30b/photo.png", "/images/profiles/30x30b/section.png"],
    crossSectionImage: "/images/profiles/30x30b/drawing.png",
    cadFileUrl: null,
    description:
      "Mã nhôm định hình 30x30B tiêu chuẩn bán chạy nhất tại TTI Việt Nam. Thành dày 1.8mm, trọng lượng ~0.80 kg/m, rãnh 8mm, lỗ tâm Ø6.8mm taro M8 trực tiếp.",
    metaTitle: "Nhôm Định Hình 30x30B Dày 1.8mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x30B dày 1.8mm, trọng lượng ~0.8 kg/m, hợp kim 6063-T5, rãnh 8mm. Kho sẵn số lượng lớn, cắt theo yêu cầu tại Biên Hòa.",
    isFeatured: true,
  },
  {
    sku: "30x30H",
    slug: "nhom-dinh-hinh-30x30h",
    name: "Nhôm Định Hình 30x30H",
    series: "30",
    loadGrade: "H",
    widthMm: 30,
    heightMm: 30,
    slotWidthMm: 8,
    wallThicknessMm: 2.0,
    weightPerMeterKg: 0.95,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x30h/photo.png", "/images/profiles/30x30h/section.png"],
    crossSectionImage: "/images/profiles/30x30h/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x30H bản chịu tải cao (Heavy Duty) dày 2.0mm, mặt cắt gân tăng cứng lớn cho khung máy CNC mini, băng tải và cơ cấu robot nhỏ.",
    metaTitle: "Nhôm Định Hình 30x30H Chịu Tải Nặng | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x30H hệ 30 chịu tải cao, dày 2.0mm, ~0.95 kg/m, rãnh 8mm. Nhận cắt và gia công CNC chính xác tại TTI Việt Nam.",
    isFeatured: false,
  },
  {
    sku: "30x60A",
    slug: "nhom-dinh-hinh-30x60a",
    name: "Nhôm Định Hình 30x60A",
    series: "30",
    loadGrade: "A",
    widthMm: 30,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 1.5,
    weightPerMeterKg: 1.25,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x60a/photo.png", "/images/profiles/30x60a/section.png"],
    crossSectionImage: "/images/profiles/30x60a/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x60A dòng kinh tế, dùng làm thanh dầm đỡ mặt bàn thao tác, khung vách bảo vệ máy và kết cấu khung kệ công nghiệp nhẹ.",
    metaTitle: "Nhôm Định Hình 30x60A Rãnh 8mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x60A hệ 30 rãnh 8mm, dày 1.5mm, ~1.25 kg/m. Đặt cắt theo bảng quy cách trực tuyến tại TTI Việt Nam.",
    isFeatured: false,
  },
  {
    sku: "30x60AB",
    slug: "nhom-dinh-hinh-30x60ab",
    name: "Nhôm Định Hình 30x60AB",
    series: "30",
    loadGrade: "AB",
    widthMm: 30,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 1.65,
    weightPerMeterKg: 1.32,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x60ab/photo.png", "/images/profiles/30x60ab/section.png"],
    crossSectionImage: "/images/profiles/30x60ab/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x60AB độ cứng trung bình cao, ổn định kích thước tốt cho hệ thống khung băng tải PVC nhẹ và bàn lắp ráp linh kiện.",
    metaTitle: "Nhôm Định Hình 30x60AB Hệ 30 Rãnh 8mm | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x60AB dày 1.65mm, trọng lượng ~1.32 kg/m, hợp kim 6063-T5 anode mờ bạc. Báo giá B2B nhanh chóng.",
    isFeatured: false,
  },
  {
    sku: "30x60B",
    slug: "nhom-dinh-hinh-30x60b",
    name: "Nhôm Định Hình 30x60B",
    series: "30",
    loadGrade: "B",
    widthMm: 30,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 1.8,
    weightPerMeterKg: 1.41,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x60b/photo.png", "/images/profiles/30x60b/section.png"],
    crossSectionImage: "/images/profiles/30x60b/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x60B chuẩn công nghiệp, dày 1.8mm, trọng lượng ~1.41 kg/m, hợp kim 6063-T5. Phù hợp dầm chịu lực khung máy, băng tải và bàn kiểm tra QC.",
    metaTitle: "Nhôm Định Hình 30x60B Dày 1.8mm | 1.41 kg/m | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x60B dày 1.8mm, ~1.41 kg/m, hợp kim 6063-T5 rãnh 8mm. Hỗ trợ cắt theo danh sách & cung cấp đầy đủ phụ kiện lắp ráp.",
    isFeatured: true,
  },
  {
    sku: "30x60H",
    slug: "nhom-dinh-hinh-30x60h",
    name: "Nhôm Định Hình 30x60H",
    series: "30",
    loadGrade: "H",
    widthMm: 30,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 2.2,
    weightPerMeterKg: 1.65,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/30x60h/photo.png", "/images/profiles/30x60h/section.png"],
    crossSectionImage: "/images/profiles/30x60h/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 30x60H chịu tải nặng hệ 30, vách dày 2.2mm, chống võng tốt trên nhịp dài cho khung băng tải công nghiệp và giàn máy tự động.",
    metaTitle: "Nhôm Định Hình 30x60H Chịu Tải Nặng | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 30x60H rãnh 8mm, dày 2.2mm, ~1.65 kg/m, hợp kim 6063-T5. Giao hàng nhanh khu công nghiệp Đồng Nai, Bình Dương, TP.HCM.",
    isFeatured: false,
  },

  // HỆ 40
  {
    sku: "40x40",
    slug: "nhom-dinh-hinh-40x40",
    name: "Nhôm Định Hình 40x40",
    series: "40",
    loadGrade: "Standard",
    widthMm: 40,
    heightMm: 40,
    slotWidthMm: 8,
    wallThicknessMm: 1.8,
    weightPerMeterKg: 1.35,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/40x40/photo.png", "/images/profiles/40x40/section.png"],
    crossSectionImage: "/images/profiles/40x40/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 40x40 tiêu chuẩn rãnh 8mm, độ cứng xoắn cao, lựa chọn chủ lực cho khung máy tự động hóa, chân băng tải, buồng an toàn robot và khung giá kệ tải trung.",
    metaTitle: "Nhôm Định Hình 40x40 Hệ 40 Rãnh 8mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 40x40 rãnh 8mm, dày 1.8mm, ~1.35 kg/m, hợp kim 6063-T5 anode mờ bạc. Sẵn kho 6m, hỗ trợ cắt gia công chính xác.",
    isFeatured: true,
  },
  {
    sku: "40x40H",
    slug: "nhom-dinh-hinh-40x40h",
    name: "Nhôm Định Hình 40x40H",
    series: "40",
    loadGrade: "H",
    widthMm: 40,
    heightMm: 40,
    slotWidthMm: 8,
    wallThicknessMm: 2.4,
    weightPerMeterKg: 1.72,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/40x40h/photo.png", "/images/profiles/40x40h/section.png"],
    crossSectionImage: "/images/profiles/40x40h/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 40x40H hệ chịu tải nặng, thành dày 2.4mm, trọng lượng ~1.72 kg/m. Chịu rung động tốt cho khung máy CNC, trạm hàn tự động và giá đỡ khuôn.",
    metaTitle: "Nhôm Định Hình 40x40H Chịu Tải Nặng | Rãnh 8mm | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 40x40H dày 2.4mm, trọng lượng 1.72 kg/m, rãnh 8mm. Nhập bảng cắt nhận báo giá nhanh từ TTI Việt Nam.",
    isFeatured: true,
  },
  {
    sku: "40x60",
    slug: "nhom-dinh-hinh-40x60",
    name: "Nhôm Định Hình 40x60",
    series: "40",
    loadGrade: "Standard",
    widthMm: 40,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 2.0,
    weightPerMeterKg: 1.98,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/40x60/photo.png", "/images/profiles/40x60/section.png"],
    crossSectionImage: "/images/profiles/40x60/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 40x60 hệ 40 rãnh 8mm, mô-men quán tính lớn theo phương đứng, lý tưởng cho khung băng tải tải trung bình và trụ đứng máy kiểm tra.",
    metaTitle: "Nhôm Định Hình 40x60 Rãnh 8mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 40x60 dày 2.0mm, ~1.98 kg/m, hợp kim 6063-T5. Cắt chính xác theo bản vẽ kỹ thuật.",
    isFeatured: false,
  },
  {
    sku: "40x80H",
    slug: "nhom-dinh-hinh-40x80h",
    name: "Nhôm Định Hình 40x80H",
    series: "40",
    loadGrade: "H",
    widthMm: 40,
    heightMm: 80,
    slotWidthMm: 8,
    wallThicknessMm: 2.5,
    weightPerMeterKg: 3.15,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/40x80h/photo.png", "/images/profiles/40x80h/section.png"],
    crossSectionImage: "/images/profiles/40x80h/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 40x80H dòng tải nặng với 6 rãnh T chuẩn 8mm, chịu uốn cực cao cho khung băng tải con lăn, thân máy tự động cỡ lớn và khung sàn thao tác.",
    metaTitle: "Nhôm Định Hình 40x80H Tải Nặng | Rãnh 8mm | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 40x80H dày 2.5mm, ~3.15 kg/m, hợp kim 6063-T5 rãnh 8mm. Sẵn kho tại Đồng Nai, cắt theo yêu cầu.",
    isFeatured: true,
  },

  // HỆ 45
  {
    sku: "45x45",
    slug: "nhom-dinh-hinh-45x45",
    name: "Nhôm Định Hình 45x45",
    series: "45",
    loadGrade: "Standard",
    widthMm: 45,
    heightMm: 45,
    slotWidthMm: 10,
    wallThicknessMm: 2.2,
    weightPerMeterKg: 1.8,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/45x45/photo.png", "/images/profiles/45x45/section.png"],
    crossSectionImage: "/images/profiles/45x45/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 45x45 chuẩn châu Âu rãnh 10mm, trọng lượng ~1.80 kg/m, hợp kim 6063-T5. Tương thích bu-lông M8/M10, ứng dụng rộng trong dây chuyền lắp ráp ô tô, FDI.",
    metaTitle: "Nhôm Định Hình 45x45 Rãnh 10mm | 1.8 kg/m | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 45x45 hệ 45 rãnh 10mm, trọng lượng ~1.8 kg/m, hợp kim 6063-T5. Đầy đủ phụ kiện con trượt rãnh 10, ke góc 4545.",
    isFeatured: true,
  },

  // HỆ 50 & 60
  {
    sku: "50x50",
    slug: "nhom-dinh-hinh-50x50",
    name: "Nhôm Định Hình 50x50",
    series: "50",
    loadGrade: "Standard",
    widthMm: 50,
    heightMm: 50,
    slotWidthMm: 10,
    wallThicknessMm: 2.2,
    weightPerMeterKg: 2.15,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/50x50/photo.png", "/images/profiles/50x50/section.png"],
    crossSectionImage: "/images/profiles/50x50/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 50x50 rãnh 10mm độ cứng vững vượt trội, dùng cho cột đỡ khung máy công nghiệp nặng và hàng rào an toàn nhà máy tự động.",
    metaTitle: "Nhôm Định Hình 50x50 Rãnh 10mm | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 50x50 hệ 50 rãnh 10mm, dày 2.2mm, ~2.15 kg/m. Đặt cắt chính xác tại kho TTI Việt Nam.",
    isFeatured: false,
  },
  {
    sku: "60x60B",
    slug: "nhom-dinh-hinh-60x60b",
    name: "Nhôm Định Hình 60x60B",
    series: "60",
    loadGrade: "B",
    widthMm: 60,
    heightMm: 60,
    slotWidthMm: 8,
    wallThicknessMm: 2.3,
    weightPerMeterKg: 2.75,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/60x60b/photo.png", "/images/profiles/60x60b/section.png"],
    crossSectionImage: "/images/profiles/60x60b/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 60x60B kết cấu vuông chịu tải lớn, thích hợp làm trụ đứng băng tải nặng, khung máy đóng gói công suất lớn và sàn thao tác kỹ thuật.",
    metaTitle: "Nhôm Định Hình 60x60B Hệ 60 | 6063-T5 | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 60x60B dày 2.3mm, ~2.75 kg/m, hợp kim 6063-T5 anode mờ bạc. Báo giá B2B cạnh tranh từ TTI Việt Nam.",
    isFeatured: false,
  },

  // HỆ 80
  {
    sku: "80x80",
    slug: "nhom-dinh-hinh-80x80",
    name: "Nhôm Định Hình 80x80",
    series: "80",
    loadGrade: "H",
    widthMm: 80,
    heightMm: 80,
    slotWidthMm: 8,
    wallThicknessMm: 2.5,
    weightPerMeterKg: 4.76,
    standardLengthM: 6,
    alloy: "6063-T5",
    surfaceFinish: "Anode mờ bạc",
    images: ["/images/profiles/80x80/photo.png", "/images/profiles/80x80/section.png"],
    crossSectionImage: "/images/profiles/80x80/drawing.png",
    cadFileUrl: null,
    description:
      "Nhôm định hình 80x80 hạng nặng với 8 rãnh T chuẩn 8mm, vách dày 2.5mm, trọng lượng ~4.76 kg/m, hợp kim 6063-T5. Chuyên dùng cho chân máy CNC, bệ robot công nghiệp và khung máy tải trọng lớn.",
    metaTitle: "Nhôm Định Hình 80x80 Dày 2.5mm | 4.76 kg/m | TTI Việt Nam",
    metaDescription:
      "Nhôm định hình 80x80 dày 2.5mm, ~4.76 kg/m, hợp kim 6063-T5 chịu tải nặng. Hỗ trợ cắt chính xác & giao hàng công trình toàn quốc.",
    isFeatured: true,
  },
];

const ACCESSORIES_SEED = [
  // Con trượt bi
  {
    sku: "CT-R6-M4M5",
    slug: "con-truot-bi-ranh-6",
    name: "Con Trượt Bi Rãnh 6 (M4 / M5)",
    category: "con-truot",
    compatibleSeries: ["15", "20"],
    compatibleSlotWidthMm: 6,
    material: "Thép carbon mạ Niken, có bi lò xo chống trượt",
    unit: "Cái",
    image: "/images/accessories/con-truot.svg",
    description:
      "Con trượt bi rãnh 6 lắp thẳng từ mặt ngoài rãnh nhôm hệ 15/20, có bi giữ vị trí giúp lắp ráp nhanh không cần luồn từ đầu thanh.",
  },
  {
    sku: "CT-R8-M6M8",
    slug: "con-truot-bi-ranh-8",
    name: "Con Trượt Bi Rãnh 8 (M6 / M8)",
    category: "con-truot",
    compatibleSeries: ["30", "40", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Thép carbon mạ Niken chịu lực",
    unit: "Cái",
    image: "/images/accessories/con-truot.svg",
    description:
      "Con trượt bi rãnh 8 chuyên dụng cho nhôm hệ 30, 40, 60, 80. Ren sắc nét M6/M8, bi đàn hồi giữ chắc trong rãnh đứng.",
  },
  {
    sku: "CT-R10-M8",
    slug: "con-truot-bi-ranh-10",
    name: "Con Trượt Bi Rãnh 10 (M8)",
    category: "con-truot",
    compatibleSeries: ["45", "50"],
    compatibleSlotWidthMm: 10,
    material: "Thép carbon mạ kẽm trắng / Niken",
    unit: "Cái",
    image: "/images/accessories/con-truot.svg",
    description:
      "Con trượt bi rãnh 10 dùng cho nhôm định hình 45x45, 50x50 tiêu chuẩn châu Âu, chịu mô-men siết cao.",
  },

  // Ke góc
  {
    sku: "KG-2020",
    slug: "ke-goc-nhom-2020",
    name: "Ke Góc Nhôm Đúc 2020",
    category: "ke-goc",
    compatibleSeries: ["15", "20"],
    compatibleSlotWidthMm: 6,
    material: "Nhôm đúc áp lực ADC12",
    unit: "Cái",
    image: "/images/accessories/ke-goc.svg",
    description:
      "Ke góc vuông 90° kích thước 20x20x17mm chuyên dùng liên kết khung nhôm định hình hệ 20 (20x20, 20x40, 20x60).",
  },
  {
    sku: "KG-3030",
    slug: "ke-goc-nhom-3030",
    name: "Ke Góc Nhôm Đúc 3030",
    category: "ke-goc",
    compatibleSeries: ["30"],
    compatibleSlotWidthMm: 8,
    material: "Nhôm đúc áp lực ADC12",
    unit: "Cái",
    image: "/images/accessories/ke-goc.svg",
    description:
      "Ke góc vuông 90° kích thước 30x30x28mm có vấu định vị rãnh 8mm, liên kết cứng vững cho bàn thao tác và khung hệ 30.",
  },
  {
    sku: "KG-4040",
    slug: "ke-goc-nhom-4040",
    name: "Ke Góc Nhôm Đúc 4040",
    category: "ke-goc",
    compatibleSeries: ["40", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Nhôm đúc áp lực ADC12 chịu lực",
    unit: "Cái",
    image: "/images/accessories/ke-goc.svg",
    description:
      "Ke góc nhôm đúc 40x40x35mm dày dặn, chống vặn xoắn góc vuông cho khung máy tự động hệ 40, 60, 80.",
  },
  {
    sku: "KG-4545",
    slug: "ke-goc-nhom-4545",
    name: "Ke Góc Nhôm Đúc 4545",
    category: "ke-goc",
    compatibleSeries: ["45", "50"],
    compatibleSlotWidthMm: 10,
    material: "Nhôm đúc áp lực ADC12",
    unit: "Cái",
    image: "/images/accessories/ke-goc.svg",
    description:
      "Ke góc 45x45x40mm rãnh 10mm dùng cho nhôm định hình 45x45 và 50x50, bề mặt phun cát đồng màu nhôm anode.",
  },

  // Nẹp rãnh
  {
    sku: "NR-R6",
    slug: "nep-ranh-cao-su-6mm",
    name: "Nẹp Che Rãnh Nhôm 6mm (PVC/Cao Su)",
    category: "nep-ranh",
    compatibleSeries: ["15", "20"],
    compatibleSlotWidthMm: 6,
    material: "Nhựa PVC / Cao su EPDM dẻo (Đen / Xám / Xanh)",
    unit: "Mét",
    image: "/images/accessories/nep-ranh.svg",
    description:
      "Nẹp che rãnh 6mm chống bám bụi bẩn, giấu dây cảm biến gọn gàng và tăng tính thẩm mỹ công nghiệp.",
  },
  {
    sku: "NR-R8",
    slug: "nep-ranh-cao-su-8mm",
    name: "Nẹp Che Rãnh Nhôm 8mm (PVC/Cao Su)",
    category: "nep-ranh",
    compatibleSeries: ["30", "40", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Nhựa PVC / Cao su EPDM dẻo (Đen / Xám / Xanh)",
    unit: "Mét",
    image: "/images/accessories/nep-ranh.svg",
    description:
      "Nẹp bịt rãnh 8mm lắp chặt vào rãnh T nhôm hệ 30/40/60/80, bảo vệ dây điện và ngăn dị vật trong phòng sạch.",
  },
  {
    sku: "NR-R10",
    slug: "nep-ranh-cao-su-10mm",
    name: "Nẹp Che Rãnh Nhôm 10mm (PVC/Cao Su)",
    category: "nep-ranh",
    compatibleSeries: ["45", "50"],
    compatibleSlotWidthMm: 10,
    material: "Nhựa PVC / Cao su EPDM dẻo",
    unit: "Mét",
    image: "/images/accessories/nep-ranh.svg",
    description:
      "Nẹp che rãnh 10mm chuẩn cho nhôm định hình 45x45 và 50x50, đàn hồi tốt, dễ thi công cắt nối.",
  },

  // Bản lề nhôm
  {
    sku: "BL-3030",
    slug: "ban-le-nhom-3030",
    name: "Bản Lề Nhôm Định Hình 3030",
    category: "ban-le",
    compatibleSeries: ["30"],
    compatibleSlotWidthMm: 8,
    material: "Hợp kim nhôm đúc / Hợp kim kẽm sơn tĩnh điện",
    unit: "Cái",
    image: "/images/accessories/ban-le.svg",
    description:
      "Bản lề mở 180° cho cửa tủ máy, buồng che chắn an toàn bằng nhôm định hình hệ 30.",
  },
  {
    sku: "BL-4040",
    slug: "ban-le-nhom-4040",
    name: "Bản Lề Nhôm Định Hình 4040 / 4545",
    category: "ban-le",
    compatibleSeries: ["40", "45", "50", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Hợp kim nhôm đúc chịu lực, trục thép không gỉ",
    unit: "Cái",
    image: "/images/accessories/ban-le.svg",
    description:
      "Bản lề cửa chịu tải lớn dùng cho cửa bảo vệ máy CNC, buồng robot dùng nhôm hệ 40 và hệ 45.",
  },

  // Nắp bịt đầu nhôm
  {
    sku: "NB-2020",
    slug: "nap-bit-dau-nhom-2020",
    name: "Nắp Bịt Đầu Nhôm 20x20 (Nhựa ABS)",
    category: "nap-bit",
    compatibleSeries: ["20"],
    compatibleSlotWidthMm: 6,
    material: "Nhựa ABS đen công nghiệp chống va đập",
    unit: "Cái",
    image: "/images/accessories/nap-bit.svg",
    description:
      "Nắp chụp bịt đầu mặt cắt nhôm 20x20 tránh trầy xước tay khi thao tác và ngăn bụi vào lõi nhôm.",
  },
  {
    sku: "NB-3030",
    slug: "nap-bit-dau-nhom-3030",
    name: "Nắp Bịt Đầu Nhôm 30x30 (Nhựa ABS)",
    category: "nap-bit",
    compatibleSeries: ["30"],
    compatibleSlotWidthMm: 8,
    material: "Nhựa ABS đen công nghiệp",
    unit: "Cái",
    image: "/images/accessories/nap-bit.svg",
    description:
      "Nắp bịt đầu nhôm 30x30 đóng khít lỗ tâm Ø6.8mm, hoàn thiện an toàn đầu thanh nhôm.",
  },
  {
    sku: "NB-4040",
    slug: "nap-bit-dau-nhom-4040",
    name: "Nắp Bịt Đầu Nhôm 40x40 / 45x45 (Nhựa ABS)",
    category: "nap-bit",
    compatibleSeries: ["40", "45", "50", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Nhựa ABS đen công nghiệp",
    unit: "Cái",
    image: "/images/accessories/nap-bit.svg",
    description:
      "Nắp bịt đầu bảo vệ an toàn cho đầu cắt nhôm định hình hệ 40/45/80 (có đủ quy cách 40x40, 40x80, 45x45, 80x80).",
  },

  // Chân tăng chỉnh
  {
    sku: "CTC-M8-D50",
    slug: "chan-tang-chinh-de-cao-su-m8-d50",
    name: "Chân Tăng Chỉnh Đế Cao Su M8 - D50",
    category: "chan-tang-chinh",
    compatibleSeries: ["20", "30"],
    compatibleSlotWidthMm: 8,
    material: "Trục thép mạ kẽm M8 + Đế cao su chống trượt",
    unit: "Cái",
    image: "/images/accessories/chan-tang-chinh.svg",
    description:
      "Chân đế tăng chỉnh chiều cao chống rung cho bàn thao tác nhôm 30x30, chịu tải 100kg/chân.",
  },
  {
    sku: "CTC-M12-D60",
    slug: "chan-tang-chinh-chiu-luc-m12-d60",
    name: "Chân Tăng Chỉnh Chịu Lực M12 - D60",
    category: "chan-tang-chinh",
    compatibleSeries: ["40", "45", "50", "60", "80"],
    compatibleSlotWidthMm: 8,
    material: "Thép mạ niken / Inox 304 + Đệm cao su chịu lực",
    unit: "Cái",
    image: "/images/accessories/chan-tang-chinh.svg",
    description:
      "Chân tăng chỉnh chịu tải nặng 300kg/chân cho khung máy tự động và băng tải nhôm hệ 40, 45, 60, 80.",
  },
];

async function main() {
  console.log("🚀 Bắt đầu seed dữ liệu Nhôm Định Hình TTI Việt Nam...");

  // 1. Seed Admin User
  const adminEmail = process.env.ADMIN_EMAIL || "admin@ttivietnam.vn";
  const adminPassword = process.env.ADMIN_PASSWORD || "TTI@Admin2026";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash,
      name: "Quản trị viên TTI Việt Nam",
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin user ready: ${adminEmail}`);

  // 2. Seed Aluminum Profiles (Original 21 TTI SKUs synced with Excel weights + 74 new Excel SKUs = 95 SKUs)
  const mergedProfiles = [
    ...PROFILES_SEED.map((p) => {
      const sync = EXCEL_WEIGHT_SYNC[p.sku];
      if (!sync) return p;
      return {
        ...p,
        weightPerMeterKg: sync.weightPerMeterKg,
        ...(sync.updateImages && sync.images.length > 0
          ? {
              images: sync.images,
              crossSectionImage: sync.crossSectionImage,
            }
          : {}),
      };
    }),
    ...EXCEL_NEW_PROFILES,
  ];

  const createdProfiles = [];
  for (const profile of mergedProfiles) {
    const record = await prisma.aluminumProfile.upsert({
      where: { sku: profile.sku },
      update: {
        name: profile.name,
        series: profile.series,
        loadGrade: profile.loadGrade,
        widthMm: profile.widthMm,
        heightMm: profile.heightMm,
        slotWidthMm: profile.slotWidthMm,
        wallThicknessMm: profile.wallThicknessMm,
        weightPerMeterKg: profile.weightPerMeterKg,
        standardLengthM: profile.standardLengthM,
        alloy: profile.alloy,
        surfaceFinish: profile.surfaceFinish,
        images: profile.images,
        crossSectionImage: profile.crossSectionImage,
        description: profile.description,
        metaTitle: profile.metaTitle,
        metaDescription: profile.metaDescription,
        isFeatured: profile.isFeatured,
      },
      create: profile,
    });
    createdProfiles.push(record);
  }
  console.log(`✅ Seeded ${createdProfiles.length} mã nhôm định hình.`);

  // 3. Seed Accessories
  const createdAccessories = [];
  for (const acc of ACCESSORIES_SEED) {
    const record = await prisma.accessory.upsert({
      where: { sku: acc.sku },
      update: {
        name: acc.name,
        category: acc.category,
        compatibleSeries: acc.compatibleSeries,
        compatibleSlotWidthMm: acc.compatibleSlotWidthMm,
        material: acc.material,
        unit: acc.unit,
        image: acc.image,
        description: acc.description,
      },
      create: acc,
    });
    createdAccessories.push(record);
  }
  console.log(`✅ Seeded ${createdAccessories.length} phụ kiện lắp ráp.`);

  // 4. Auto-map N-N ProfileAccessory compatibility based on series & slot width
  let linkCount = 0;
  for (const profile of createdProfiles) {
    for (const acc of createdAccessories) {
      const seriesMatch = acc.compatibleSeries.includes(profile.series);
      const slotMatch =
        acc.compatibleSlotWidthMm === null ||
        acc.compatibleSlotWidthMm === profile.slotWidthMm ||
        acc.category === "chan-tang-chinh" ||
        acc.category === "ban-le" ||
        acc.category === "nap-bit";

      if (seriesMatch && slotMatch) {
        await prisma.profileAccessory.upsert({
          where: {
            profileId_accessoryId: {
              profileId: profile.id,
              accessoryId: acc.id,
            },
          },
          update: {},
          create: {
            profileId: profile.id,
            accessoryId: acc.id,
          },
        });
        linkCount++;
      }
    }
  }
  console.log(`✅ Đã liên kết ${linkCount} cặp Nhôm - Phụ kiện tương thích.`);

  // 5. Seed 1 sample QuoteRequest if none exists (so /admin/quotes looks populated immediately)
  const existingQuotes = await prisma.quoteRequest.count();
  if (existingQuotes === 0) {
    await prisma.quoteRequest.create({
      data: {
        quoteCode: "TTI-20261222-001",
        customerName: "Nguyễn Minh Tuấn (Mẫu)",
        companyName: "Công ty TNHH Cơ Khí Tự Động Hóa Đồng Nai",
        phone: "0912 345 678",
        email: "muahang@cokhitdh.vn",
        shippingAddress: "KCN Amata, TP. Biên Hòa, Đồng Nai",
        note: "Cắt dung sai ±0.5mm, xuất hóa đơn VAT 8%. Cần giao trước thứ 6.",
        status: "NEW",
        totalMeters: 42.4,
        estimatedWeightKg: 49.48,
        items: {
          create: [
            {
              itemType: "PROFILE",
              profileSku: "30x30B",
              profileName: "Nhôm Định Hình 30x30B",
              cutLengthMm: 1200,
              quantity: 16,
              unit: "Đoạn",
              machiningNote: "Taro 2 đầu M8",
              totalMeters: 19.2,
              estimatedWeightKg: 15.36,
            },
            {
              itemType: "PROFILE",
              profileSku: "40x40",
              profileName: "Nhôm Định Hình 40x40",
              cutLengthMm: 1450,
              quantity: 16,
              unit: "Đoạn",
              machiningNote: "Khoan lỗ 8mm cách đầu 20mm",
              totalMeters: 23.2,
              estimatedWeightKg: 31.32,
            },
            {
              itemType: "ACCESSORY",
              profileSku: "KG-3030",
              profileName: "Ke Góc Nhôm Đúc 3030",
              cutLengthMm: 0,
              quantity: 40,
              unit: "Cái",
              machiningNote: "Kèm con trượt bi rãnh 8",
              totalMeters: 0,
              estimatedWeightKg: 2.8,
            },
          ],
        },
      },
    });
    console.log("✅ Seeded 1 đơn báo giá mẫu cho trang quản trị /admin/quotes.");
  }

  console.log("🎉 Seed hoàn tất!");
}

main()
  .catch((e) => {
    console.error("❌ Lỗi khi seed database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
