import { z } from "zod";

export const quoteItemSchema = z.object({
  itemType: z.enum(["PROFILE", "ACCESSORY"]).default("PROFILE"),
  profileSku: z.string().min(1, "Mã sản phẩm không được trống").max(80),
  profileName: z.string().max(200).optional().nullable(),
  cutLengthMm: z.coerce.number().int().min(0).max(12000).default(0),
  quantity: z.coerce.number().int().min(1, "Số lượng tối thiểu là 1").max(100000),
  unit: z.string().max(30).default("Đoạn"),
  machiningNote: z.string().max(300).optional().nullable(),
  weightPerMeterKg: z.coerce.number().min(0).max(100).optional().default(0),
});

export const createQuoteSchema = z.object({
  customerName: z.string().trim().min(2, "Vui lòng nhập họ tên liên hệ").max(120),
  companyName: z.string().trim().max(200).optional().nullable(),
  phone: z
    .string()
    .trim()
    .min(8, "Số điện thoại/Zalo không hợp lệ")
    .max(30),
  email: z
    .string()
    .trim()
    .email("Email không đúng định dạng")
    .optional()
    .or(z.literal(""))
    .nullable(),
  shippingAddress: z.string().trim().max(300).optional().nullable(),
  note: z.string().trim().max(2000).optional().nullable(),
  attachmentUrl: z.string().trim().max(500).optional().nullable(),
  items: z.array(quoteItemSchema).default([]),
});

export const aluminumProfileSchema = z.object({
  sku: z.string().trim().min(2).max(50),
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(3).max(180),
  series: z.enum(["15", "20", "30", "40", "45", "50", "60", "80", "khac"]),
  loadGrade: z.string().trim().min(1).max(30).default("Standard"),
  widthMm: z.coerce.number().positive(),
  heightMm: z.coerce.number().positive(),
  slotWidthMm: z.coerce.number().int().refine((v) => [0, 6, 8, 10].includes(v), {
    message: "Kích thước rãnh phải là 0, 6, 8 hoặc 10mm",
  }),
  wallThicknessMm: z.coerce.number().positive(),
  weightPerMeterKg: z.coerce.number().positive(),
  standardLengthM: z.coerce.number().positive().default(6),
  alloy: z.string().trim().min(2).max(40).default("6063-T5"),
  surfaceFinish: z.string().trim().min(2).max(80).default("Anode mờ bạc"),
  images: z.array(z.string()).default([]),
  crossSectionImage: z.string().optional().nullable(),
  cadFileUrl: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  metaTitle: z.string().max(160).optional().nullable(),
  metaDescription: z.string().max(320).optional().nullable(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  accessoryIds: z.array(z.string()).optional(),
});

export const accessorySchema = z.object({
  sku: z.string().trim().min(2).max(50),
  slug: z.string().trim().min(2).max(120),
  name: z.string().trim().min(3).max(180),
  category: z.enum([
    "con-truot",
    "ke-goc",
    "nep-ranh",
    "ban-le",
    "nap-bit",
    "chan-tang-chinh",
  ]),
  compatibleSeries: z.array(z.string()).default([]),
  compatibleSlotWidthMm: z.coerce.number().int().optional().nullable(),
  material: z.string().trim().min(2).max(150),
  unit: z.enum(["Cái", "Bộ", "Mét"]).default("Cái"),
  image: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});
