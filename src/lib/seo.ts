import { COMPANY_INFO, SERIES_MAP } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";

export const DEFAULT_OG_IMAGE = "/images/brand/tti-brand-banner.jpg";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "https://ttivn.com.vn"
  ).replace(/\/+$/, "");
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return getSiteUrl();
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${normalized}`;
}

export interface ProductFaqItem {
  question: string;
  answer: string;
}

export function buildProductFaqs(
  profile: {
    sku: string;
    name: string;
    series: string;
    widthMm: number;
    heightMm: number;
    slotWidthMm: number;
    wallThicknessMm: number;
    weightPerMeterKg: number;
    standardLengthM: number;
    alloy: string;
    surfaceFinish: string;
  },
  compatibleAccessories: Array<{ name: string; sku: string }>
): ProductFaqItem[] {
  const barWeightKg = formatNumber(
    profile.weightPerMeterKg * profile.standardLengthM,
    2
  );
  const meterWeightKg = formatNumber(profile.weightPerMeterKg, 3);
  const seriesLabel =
    SERIES_MAP.get(profile.series)?.label || `Hệ ${profile.series}`;

  const accessorySummary =
    compatibleAccessories.length > 0
      ? compatibleAccessories
          .slice(0, 4)
          .map((a) => `${a.name} (${a.sku})`)
          .join(", ")
      : profile.slotWidthMm > 0
      ? `con trượt bi rãnh ${profile.slotWidthMm}mm, ke góc nhôm đúc ${seriesLabel}, nẹp che rãnh và nắp bịt đầu tương ứng`
      : "phụ kiện chuyên dụng theo biên dạng tại kho TTI Việt Nam";

  return [
    {
      question: `Trọng lượng 1 cây nguyên ${profile.standardLengthM}m của ${profile.name} là bao nhiêu kg?`,
      answer: `${profile.name} (mã SKU: ${profile.sku}, hợp kim ${profile.alloy}, độ dày vách ${formatNumber(
        profile.wallThicknessMm,
        2
      )}mm) có khối lượng lý thuyết khoảng ${meterWeightKg} kg/m. Do đó, 1 cây nguyên tiêu chuẩn dài ${
        profile.standardLengthM
      }m (${profile.standardLengthM * 1000}mm) nặng khoảng ${barWeightKg} kg.`,
    },
    {
      question: `Mã nhôm ${profile.sku} sử dụng loại phụ kiện lắp ráp và rãnh nào?`,
      answer:
        profile.slotWidthMm > 0
          ? `${profile.name} thuộc ${seriesLabel}, sử dụng rãnh T tiêu chuẩn rộng ${profile.slotWidthMm}mm. Các phụ kiện tương thích đồng bộ sẵn kho tại TTI gồm: ${accessorySummary}.`
          : `${profile.name} thuộc nhóm ${seriesLabel} (${profile.widthMm}×${profile.heightMm}mm, biên dạng chuyên dụng). Quý khách có thể đặt kèm ${accessorySummary} hoặc gửi bản vẽ để kỹ thuật TTI chọn khớp nối đồng bộ.`,
    },
    {
      question: `TTI Việt Nam có nhận cắt lẻ ${profile.sku} theo bản vẽ và gia công khoan/taro không?`,
      answer: `Có. Xưởng TTI tại Biên Hòa nhận cắt lẻ ${profile.sku} theo đúng danh sách PO với dung sai ±0.5mm (cắt vuông 90° hoặc vát 45°), hỗ trợ khoan lỗ bắt bu-lông, taro ren đầu thanh, quấn màng PE bảo vệ lớp ${profile.surfaceFinish.toLowerCase()} và đánh mã từng bó trước khi giao.`,
    },
    {
      question: `Thời gian báo giá VAT và giao hàng ${profile.sku} tại Đồng Nai, Bình Dương, TP.HCM là bao lâu?`,
      answer: `Phòng kinh doanh TTI phản hồi báo giá B2B kèm tối ưu cây nguyên ${profile.standardLengthM}m trong 15–30 phút (giờ hành chính). Hàng sẵn kho có thể giao trong ngày bằng xe tải tới KCN Amata, Biên Hòa 1–2, Long Thành, Nhơn Trạch, VSIP, Sóng Thần, Khu Công Nghệ Cao TP.HCM và gửi chành xe toàn quốc kèm hóa đơn VAT.`,
    },
  ];
}

export interface SeriesSeoGuide {
  headline: string;
  intro: string;
  applications: string[];
  selectionTips: string[];
}

export const SERIES_SEO_GUIDES: Record<string, SeriesSeoGuide> = {
  "15": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 15 (Rãnh 6mm)",
    intro:
      "Nhôm định hình Hệ 15 có biên dạng mỏng nhẹ, thích hợp cho các kết cấu không chịu tải trọng lớn nhưng đòi hỏi tính gọn gàng, thẩm mỹ và dễ lắp đặt cảm biến hoặc tấm che chắn.",
    applications: [
      "Khung viền bảo vệ mica/polycarbonate, cửa lùa nhẹ cho máy kiểm tra quang học",
      "Thanh gá cảm biến, khung bảng hướng dẫn thao tác (SOP) và bảng tiến độ sản xuất",
      "Thanh dẫn hướng tải nhẹ cho dây chuyền linh kiện điện tử",
    ],
    selectionTips: [
      "Sử dụng đồng bộ con trượt bi rãnh 6mm (M4/M5) và nẹp che rãnh 6mm.",
      "Ưu tiên mã 15x30 hoặc 15x60 khi cần tăng độ cứng theo phương đứng mà vẫn giữ bề rộng mỏng 15mm.",
    ],
  },
  "20": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 20 (Rãnh 6mm)",
    intro:
      "Hệ 20 là dòng nhôm tiết diện nhỏ gọn phổ biến nhất cho máy tự động mini, đồ gá kiểm tra (Jig/Fixture) và khung thiết bị phòng thí nghiệm nhờ trọng lượng nhẹ và phụ kiện rãnh 6mm dồi dào.",
    applications: [
      "Khung máy in 3D, máy khắc laser mini, buồng che chắn thiết bị đo kiểm",
      "Đồ gá Jig lắp ráp linh kiện điện tử, khung tủ trưng bày kỹ thuật",
      "Bàn thí nghiệm mini và hệ khung trượt tuyến tính tải nhẹ",
    ],
    selectionTips: [
      "Chọn 20x20 / 20x20B cho cột đứng gọn nhẹ; chọn 20x40A/B/C hoặc 20x60 cho thanh dầm ngang cần chống võng.",
      "Dùng ke góc đúc 2020 và con trượt bi rãnh 6mm (M4/M5) giúp lắp ráp nhanh không cần gia công phức tạp.",
    ],
  },
  "30": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 30 (Rãnh 8mm)",
    intro:
      "Hệ 30 là nhóm bán chạy nhất tại các nhà máy FDI điện tử, may mặc và cơ khí nhẹ. Với đầy đủ phân cấp độ dày từ loại A kinh tế đến B tiêu chuẩn và H1.7/H1.8/HB 3mm chịu tải, kỹ sư dễ tối ưu ngân sách theo đúng tải trọng bàn thao tác.",
    applications: [
      "Bàn thao tác công nhân lắp ráp điện tử chống tĩnh điện (ESD), bàn QC",
      "Khung vách ngăn phòng sạch, kệ để khay linh kiện (FIFO rack), xe đẩy nhà xưởng",
      "Khung băng tải PVC nhẹ và buồng an toàn máy bán tự động",
    ],
    selectionTips: [
      "30x30A/AB phù hợp khung vách và bàn tải nhẹ tối ưu chi phí; 30x30B (0.804 kg/m) là chuẩn bền bỉ nhất cho bàn thao tác nhà máy.",
      "Với nhịp dầm dài > 1.2m hoặc băng tải, kết hợp 30x60B, 30x90B hoặc 30x120B dùng chung toàn bộ phụ kiện rãnh 8mm.",
    ],
  },
  "40": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 40 (Rãnh 8mm)",
    intro:
      "Hệ 40 là xương sống của ngành chế tạo máy tự động hóa và dây chuyền băng tải công nghiệp. TTI cung cấp đầy đủ 33 biên dạng từ dòng hộp nhẹ (40x40F/40x60F), dòng tiêu chuẩn (40x40A/B/C/D) đến dòng chịu lực cao (40x40H, 40x80H, 40x80HB-3mm, 40x120).",
    applications: [
      "Khung máy tự động hóa, trạm lắp ráp bán tự động, máy kiểm tra AOI",
      "Chân và khung băng tải con lăn, băng tải xích, buồng bảo vệ robot công nghiệp",
      "Giá kệ chịu tải trung bình đến nặng và khung cửa tủ máy công nghiệp",
    ],
    selectionTips: [
      "40x40B (1.616 kg/m) và 40x40H (1.604 kg/m) cân bằng tối ưu giữa độ cứng xoắn và chi phí cho khung máy.",
      "Chọn dòng 40x80B / 40x80H / 40x80HB-3mm cho dầm chính chịu tải cao, dùng kèm ke góc đúc 4040 và chân tăng chỉnh M12.",
    ],
  },
  "45": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 45 (Rãnh 10mm Chuẩn EU)",
    intro:
      "Nhôm định hình Hệ 45 (45x45, rãnh 10mm) tuân thủ chuẩn cơ khí châu Âu, cho phép siết bu-lông M8/M10 lực lớn và chịu rung động tốt trong dây chuyền lắp ráp ô tô, xe máy và nhà máy FDI châu Âu.",
    applications: [
      "Dây chuyền lắp ráp cơ khí chính xác, khung máy tự động chuẩn châu Âu",
      "Hàng rào an toàn nhà máy, trụ đỡ thiết bị chịu lực siết lớn",
      "Bàn thao tác tải nặng trong xưởng cơ khí và nhà máy sản xuất phụ tùng",
    ],
    selectionTips: [
      "Luôn sử dụng đồng bộ con trượt bi rãnh 10mm (M8), ke góc 4545 và nẹp che rãnh 10mm để đảm bảo độ khít tuyệt đối.",
      "Lỗ tâm hỗ trợ taro trực tiếp để lắp chân tăng chỉnh chịu lực M12-D60.",
    ],
  },
  "50": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 50 & Băng Tải BT-50x55",
    intro:
      "Hệ 50 gồm nhôm cột vuông 50x50 rãnh 10mm độ cứng vững cao và nhôm định hình chuyên dụng cho băng tải xích BT-50x55 — đáp ứng các dây chuyền vận chuyển liên tục trong nhà máy.",
    applications: [
      "Cột đứng khung máy công nghiệp nặng và hàng rào an toàn cỡ lớn (50x50)",
      "Thân dẫn hướng dây chuyền băng tải xích nhựa/thép (BT-50x55)",
      "Khung đỡ cơ cấu truyền động chịu rung dài ngày",
    ],
    selectionTips: [
      "Mã 50x50 dùng chung phụ kiện rãnh 10mm với hệ 45 (con trượt rãnh 10, ke góc 4545, nẹp rãnh 10).",
      "Liên hệ kỹ thuật TTI để nhận bản vẽ mặt cắt chi tiết mã BT-50x55 trước khi đặt cắt theo chiều dài băng tải.",
    ],
  },
  "60": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 60 (Chịu Tải Lớn)",
    intro:
      "Nhôm định hình Hệ 60 (60x60, 60x60H, 60x60HB dày 3mm, 62x62, 60x90B, 60x120B) sở hữu mô-men quán tính lớn, thiết kế cho kết cấu chịu tải nặng mà vẫn dễ tháo lắp hơn thép hàn truyền thống.",
    applications: [
      "Trụ đứng và dầm chính cho băng tải công nghiệp nặng, hệ thống nâng hạ",
      "Khung máy đóng gói công suất lớn, sàn thao tác và bệ gá thiết bị kiểm tra nặng",
      "Kết cấu cổng trục nhẹ thay thế khung thép sơn tĩnh điện",
    ],
    selectionTips: [
      "Tương thích phụ kiện rãnh 8mm (con trượt M6/M8, ke góc 4040 và chân tăng chỉnh M12 chịu tải 300kg/chân).",
      "Chọn 60x60HB-3mm (3.141 kg/m) hoặc 60x120B (4.095 kg/m) cho kết cấu nhịp dài yêu cầu độ võng tối thiểu.",
    ],
  },
  "80": {
    headline: "Hướng dẫn chọn Nhôm Định Hình Hệ 80 (Hạng Siêu Nặng)",
    intro:
      "Hệ 80 gồm 3 cấp độ dày chuyên biệt 80x80H2.0 (3.62 kg/m), 80x80H2.5 (4.35 kg/m) và 80x80H4.0 (4.893 kg/m) với 8 rãnh T 8mm — giải pháp thay thế khung thép cho máy CNC, bệ robot và khung máy công suất lớn.",
    applications: [
      "Bệ đặt cánh tay robot công nghiệp, chân đế máy CNC và máy ép chính xác",
      "Khung máy tự động hóa hạng nặng cần giảm rung động và dễ hiệu chỉnh vị trí",
      "Hệ thống cổng trục tuyến tính và dây chuyền lắp ráp tải trọng cao",
    ],
    selectionTips: [
      "80x80H2.0 tối ưu cho cột khung cao; 80x80H2.5 cho khung máy CNC/băng tải nặng; 80x80H4.0 cho bệ robot chịu lực động lớn.",
      "Nên cắt chính xác bằng máy cưa công nghiệp tại xưởng TTI và kết hợp bản mã thép / ke góc 4040 kép để khóa cứng góc vuông.",
    ],
  },
  khac: {
    headline: "Hướng dẫn chọn Nhôm Ống D28, Nhôm Góc V & Máng Điện Công Nghiệp",
    intro:
      "Nhóm biên dạng chuyên dụng gồm nhôm ống Lean D28 (dày 1.2mm & 1.7mm), nhôm góc V đều cạnh (V30x3, V40x3/4, V50x3/4), máng điện nhôm MĐ-25x50 & MĐ-40x80 và thanh lập là, chữ H đáp ứng trọn gói vật tư phụ trợ nhà xưởng.",
    applications: [
      "Kệ con lăn trượt linh kiện (FIFO), xe đẩy ống nhôm Lean Manufacturing (D28x1.2 / D28x1.7)",
      "Máng đi dây điện, cáp khí nén gọn gàng dọc bàn thao tác & khung máy (MD-25x50, MD-40x80)",
      "Thanh gia cố góc, nẹp viền phòng sạch, thanh đỡ mặt bàn bằng nhôm góc V30/V40/V50",
    ],
    selectionTips: [
      "Chọn ống nhôm D28x1.7 cho kệ chứa linh kiện tải lớn hơn; D28x1.2 tối ưu trọng lượng cho xe đẩy và khung nhẹ.",
      "Máng điện nhôm MĐ-25x50 và MĐ-40x80 đồng màu anode mờ bạc với khung nhôm 30/40 giúp nhà xưởng thẩm mỹ và bền bỉ.",
    ],
  },
};

export function generateAutoSeoMeta(input: {
  sku: string;
  name: string;
  series: string;
  slotWidthMm: number;
  wallThicknessMm: number;
  weightPerMeterKg: number;
  alloy: string;
}): { metaTitle: string; metaDescription: string } {
  const cleanName = input.name.trim() || `Nhôm Định Hình ${input.sku.trim()}`;
  const slotPart =
    input.slotWidthMm > 0 ? `Rãnh ${input.slotWidthMm}mm` : input.alloy || "6063-T5";

  // Target 45–60 chars for Google SERP
  let metaTitle = `${cleanName} ${slotPart} | ${COMPANY_INFO.shortName}`;
  if (metaTitle.length > 60) {
    metaTitle = `${cleanName} | ${COMPANY_INFO.shortName}`;
  }
  if (metaTitle.length < 45 && input.alloy) {
    const extended = `${cleanName} ${slotPart} ${input.alloy} | ${COMPANY_INFO.shortName}`;
    if (extended.length <= 62) {
      metaTitle = extended;
    }
  }

  // Target 130–158 chars for Google SERP
  const weightTxt = formatNumber(input.weightPerMeterKg, 3);
  const wallTxt = formatNumber(input.wallThicknessMm, 2);
  const slotDesc =
    input.slotWidthMm > 0 ? `rãnh ${input.slotWidthMm}mm, ` : "";

  let metaDescription = `${cleanName} ${slotDesc}dày ${wallTxt}mm, ~${weightTxt} kg/m, hợp kim ${
    input.alloy || "6063-T5"
  }. Sẵn kho 6m, cắt lẻ ±0.5mm & báo giá VAT tại TTI Việt Nam.`;

  if (metaDescription.length > 160) {
    metaDescription = `${cleanName} ${slotDesc}dày ${wallTxt}mm, ~${weightTxt} kg/m (${
      input.alloy || "6063-T5"
    }). Sẵn kho 6m, cắt lẻ ±0.5mm tại TTI Việt Nam.`;
  }

  return { metaTitle, metaDescription };
}

export function buildProductEngineeringNotes(profile: {
  sku: string;
  name: string;
  series: string;
  loadGrade: string;
  widthMm: number;
  heightMm: number;
  slotWidthMm: number;
  wallThicknessMm: number;
  weightPerMeterKg: number;
  standardLengthM: number;
}): {
  recommendedUses: string[];
  engineeringTip: string;
  machiningOptions: string[];
} {
  const skuUpper = profile.sku.toUpperCase();
  const barKg = formatNumber(
    profile.weightPerMeterKg * (profile.standardLengthM || 6),
    2
  );

  if (skuUpper.startsWith("D28")) {
    return {
      recommendedUses: [
        "Hệ giá kệ Lean / Kaizen, xe đẩy cấp liệu FIFO trong nhà máy điện tử & lắp ráp",
        "Kệ trượt con lăn (Flow Rack) dễ tháo lắp, tái sử dụng linh hoạt khi thay đổi layout xưởng",
        "Bàn thao tác nhẹ không hàn, chống gỉ sét trong phòng sạch",
      ],
      engineeringTip: `Ống nhôm định hình ${profile.sku} (dày ${profile.wallThicknessMm}mm, ~${formatNumber(
        profile.weightPerMeterKg,
        2
      )} kg/m, ~${barKg} kg/cây 6m) nhẹ hơn ống thép bọc nhựa nhưng không bong lớp phủ và cho độ cứng xoắn cao hơn khi dùng khớp nối nhôm đúc D28.`,
      machiningOptions: [
        "Cắt thẳng 90° chuẩn ±0.5mm theo danh sách PO",
        "Đánh mã số từng đoạn theo bản vẽ lắp ráp kệ Lean",
        "Cấp kèm khớp nối nhôm đúc D28 và thanh truyền con lăn đồng bộ",
      ],
    };
  }

  if (skuUpper.startsWith("MĐ") || skuUpper.startsWith("MD")) {
    return {
      recommendedUses: [
        "Máng dẫn dây điện, cáp tín hiệu cảm biến và ống khí nén dọc thân máy tự động",
        "Bọc gọn hệ thống dây điều khiển trên khung bàn thao tác phòng sạch & dây chuyền FDI",
        "Che chắn cáp động lực chống nhiễu cơ học và tăng tính thẩm mỹ công nghiệp",
      ],
      engineeringTip: `Máng điện nhôm ${profile.sku} (${profile.widthMm}×${profile.heightMm}mm, dày ${profile.wallThicknessMm}mm) có bề mặt Anode mờ bạc đồng màu hoàn toàn với khung nhôm 6063-T5, bền vượt trội so với máng nhựa PVC thông thường.`,
      machiningOptions: [
        "Cắt lẻ chuẩn chiều dài khung máy (sai số ±0.5mm)",
        "Khoan lỗ thoát dây / lỗ bắt vít cố định vào rãnh nhôm",
        "Quấn màng PE chống trầy xước bề mặt Anode",
      ],
    };
  }

  if (skuUpper.startsWith("V")) {
    return {
      recommendedUses: [
        "Nẹp bo góc bảo vệ cạnh bàn thao tác, viền tủ điện và khung tấm nhôm/mica",
        "Thanh gia cường góc kết cấu, thanh đỡ khay hàng và giá gá cảm biến",
        "Ốp cạnh kết cấu phòng sạch yêu cầu bề mặt Anode sáng mịn, chống oxy hóa",
      ],
      engineeringTip: `Nhôm góc V ${profile.sku} (${profile.widthMm}×${profile.heightMm}mm, dày ${profile.wallThicknessMm}mm, ~${barKg} kg/cây 6m) đảm bảo góc vuông 90° sắc nét, dễ khoan bắt vít tự khoan hoặc bulong M6/M8.`,
      machiningOptions: [
        "Cắt vuông 90° hoặc cắt vát góc 45° ghép khung viền",
        "Khoan lỗ bắt vít theo bước yêu cầu của bản vẽ",
        "Giao nguyên cây 6m hoặc cắt lẻ đóng bó",
      ],
    };
  }

  const seriesGuide = SERIES_SEO_GUIDES[profile.series];
  const gradeNote =
    profile.loadGrade === "H"
      ? "thuộc phân khúc chịu tải nặng (Heavy), vách dày gia cường chống rung và chịu uốn cao"
      : profile.loadGrade === "A"
      ? "thuộc phân khúc vách mỏng tối ưu chi phí cho kết cấu tải nhẹ và khung che chắn"
      : "có độ dày thành cân bằng giữa độ cứng cơ học và chi phí đầu tư dự án";

  return {
    recommendedUses: seriesGuide?.applications || [
      "Khung máy tự động hóa, dây chuyền lắp ráp công nghiệp và đồ gá Jig",
      "Bàn thao tác phòng sạch ESD, khung che chắn an toàn và băng tải nhà xưởng",
    ],
    engineeringTip: `${profile.name} (${profile.widthMm}×${profile.heightMm}mm, rãnh ${profile.slotWidthMm}mm, dày ${profile.wallThicknessMm}mm, ~${formatNumber(
      profile.weightPerMeterKg,
      2
    )} kg/m ≈ ${barKg} kg/cây 6m) ${gradeNote}. Khi thiết kế nhịp dài, khuyến nghị tối ưu chiều dài đoạn cắt trên công cụ 1D (trừ mạch cắt 5mm) để giảm nhôm dư thừa.`,
    machiningOptions: [
      "Cắt lẻ CNC 90° / vát 45° dung sai ±0.5mm (mạch cắt lưỡi cưa 5mm)",
      "Taro ren lỗ tâm đầu thanh (M6 / M8 / M10 / M12) để gắn chân tăng chỉnh & bánh xe",
      "Khoan lỗ luồn lục giác bắt góc âm (Hidden Connector) theo bản vẽ CAD",
    ],
  };
}
