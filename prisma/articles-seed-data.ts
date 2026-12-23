export interface SeedArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: "ky-thuat" | "so-sanh" | "phu-kien" | "huong-dan";
  coverImage: string;
  relatedSkus: string[];
  metaTitle: string;
  metaDescription: string;
  readingMinutes: number;
  content: string;
}

export const PILLAR_SEO_ARTICLES: SeedArticle[] = [
  {
    slug: "bang-tra-trong-luong-nhom-dinh-hinh-6063-t5",
    title: "Bảng tra trọng lượng & độ dày 87 mã Nhôm Định Hình 6063-T5 mới nhất",
    excerpt:
      "Tổng hợp công thức tính khối lượng lý thuyết kg/m, kg/cây nguyên 6m cho đầy đủ Hệ 15, 20, 30, 40, 45, 50, 60, 80, Ống D28, Góc V và Máng điện tại kho TTI Việt Nam.",
    category: "ky-thuat",
    coverImage: "/images/factory/tti-racks-stock.jpg",
    relatedSkus: ["20x20", "30x30B", "40x40B", "40x80H", "45x45", "80x80H2.5"],
    metaTitle: "Bảng Tra Trọng Lượng Nhôm Định Hình 6063-T5 (kg/m & Cây 6m) | TTI",
    metaDescription:
      "Tra cứu nhanh trọng lượng kg/m, kg/cây 6m và độ dày vách 87 mã nhôm định hình 6063-T5 Hệ 15–80. Công thức tính dự toán chuẩn kỹ sư cơ khí tại TTI Việt Nam.",
    readingMinutes: 6,
    content: `## Tại sao kỹ sư và phòng thu mua cần tra đúng trọng lượng kg/m?

Trong sản xuất công nghiệp, nhôm định hình **hợp kim 6063-T5** thường được báo giá theo **VNĐ/mét** hoặc **VNĐ/kg** tùy số lượng đơn hàng. Chỉ cần sai lệch 0.15 kg/m ở dòng phổ thông như 30x30 hay 40x40, một đơn khung máy 500 mét có thể chênh tới **75 kg nhôm** — ảnh hưởng trực tiếp tới dự toán chi phí, độ võng khung và tải trọng vận chuyển.

Bạn có thể tra cứu trực tiếp toàn bộ 87 mã kho TTI tại công cụ tương tác [Bảng tra trọng lượng 87 mã nhôm 6063-T5](/bang-tra-trong-luong).

## Công thức tính trọng lượng nhôm định hình tiêu chuẩn

Khối lượng riêng của hợp kim nhôm **6063-T5** là **2.70 g/cm³** (2.700 kg/m³).

- **Khối lượng 1 mét dài (kg/m):** \`W = Diện tích mặt cắt (mm²) × 0.0027\`
- **Khối lượng 1 cây nguyên 6m (kg/cây):** \`W_6m = W × 6\`
- **Tổng khối lượng đơn cắt lẻ (kg):** \`Tổng kg = (Chiều dài cắt mm × Số đoạn / 1000) × W\`

## Bảng tra nhanh các mã nhôm định hình phổ biến nhất tại kho TTI

| Mã SKU | Hệ nhôm | Rãnh T | Độ dày vách | Trọng lượng (kg/m) | Nặng 1 cây 6m | Ứng dụng tiêu biểu |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 20x20 | Hệ 20 | 6mm | 1.5mm | 0.48 kg/m | 2.88 kg | Khung che chắn mini, đồ gá nhẹ |
| 20x40 | Hệ 20 | 6mm | 1.5mm | 0.85 kg/m | 5.10 kg | Thanh ngang máy in 3D, khung cảm biến |
| 30x30A | Hệ 30 | 8mm | 1.4mm | 0.65 kg/m | 3.90 kg | Bàn thao tác tải nhẹ, tủ mica |
| 30x30B | Hệ 30 | 8mm | 1.8mm | 0.80 kg/m | 4.80 kg | Bàn thao tác công nghiệp, giá kệ |
| 30x60B | Hệ 30 | 8mm | 1.8mm | 1.41 kg/m | 8.46 kg | Thanh dầm bàn kỹ thuật, khung cửa lùa |
| 40x40B | Hệ 40 | 8mm | 2.0mm | 1.61 kg/m | 9.66 kg | Khung máy tự động, khung bao an toàn |
| 40x40H | Hệ 40 | 8mm | 2.4mm | 1.72 kg/m | 10.32 kg | Khung máy CNC, trạm lắp ráp chịu rung |
| 40x80H | Hệ 40 | 8mm | 2.5mm | 3.15 kg/m | 18.90 kg | Dầm chính băng tải con lăn, khung nặng |
| 45x45 | Hệ 45 | 10mm | 2.2mm | 1.80 kg/m | 10.80 kg | Chuẩn Châu Âu (EU), dây chuyền FDI |
| 80x80H2.5 | Hệ 80 | 8mm | 2.5mm | 4.76 kg/m | 28.56 kg | Trụ cổng trục, thân máy công suất lớn |

## Dung sai trọng lượng thực tế khi nghiệm thu

Theo tiêu chuẩn ép đùn nhôm công nghiệp **GB/T 5237 / ASTM B221**, dung sai độ dày thành nhôm dao động khoảng **±0.10mm – ±0.15mm**, do đó trọng lượng thực tế mỗi lô hàng có thể chênh nhẹ **±3% – ±5%** so với khối lượng lý thuyết.

Khi đặt hàng tại **CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM** (Biên Hòa, Đồng Nai), khách hàng có thể dùng ngay [Công cụ Bảng Cắt 1D & Tính Cây 6m](/bang-cat-bao-gia) để hệ thống tự tính số mét dài, trọng lượng dự kiến và gửi yêu cầu báo giá VAT chỉ trong 1 phút.`,
  },
  {
    slug: "so-sanh-nhom-dinh-hinh-30x30a-30x30ab-30x30b-30x30h",
    title: "So sánh chi tiết Nhôm Định Hình 30x30A, 30x30AB, 30x30B và 30x30H1.8",
    excerpt:
      "Phân biệt độ dày thành, trọng lượng kg/m, khả năng chịu lực và cách chọn đúng mã nhôm Hệ 30 giúp tiết kiệm 15–25% chi phí khung bàn thao tác, tủ bảo vệ máy.",
    category: "so-sanh",
    coverImage: "/images/factory/tti-cross-section-hand.jpg",
    relatedSkus: ["30x30A", "30x30AB", "30x30B", "30x30H1.8", "30x60B"],
    metaTitle: "So Sánh Nhôm Định Hình 30x30A, 30x30AB, 30x30B & 30x30H | TTI",
    metaDescription:
      "Hướng dẫn phân biệt 30x30A, 30x30AB, 30x30B và 30x30H1.8 (rãnh 8mm, hợp kim 6063-T5): độ dày vách, trọng lượng kg/m và ứng dụng tối ưu chi phí.",
    readingMinutes: 5,
    content: `## Nhôm định hình Hệ 30 — Dòng bán chạy nhất cho nhà máy điện tử & lắp ráp

Trong các nhà máy tại KCN Amata, Biên Hòa 2, VSIP hay Khu Công Nghệ Cao TP.HCM, **nhôm định hình 30x30 rãnh 8mm** chiếm tỷ lệ sử dụng lớn nhất để dựng bàn thao tác chống tĩnh điện (ESD), khung che chắn an toàn và giá kệ linh kiện.

Tuy cùng kích thước ngoài **30×30mm** và cùng dùng phụ kiện **rãnh 8mm**, nhưng ký hiệu đuôi **A / AB / B / H** lại quyết định độ dày vách, độ cứng và đơn giá chênh lệch đáng kể.

## Bảng so sánh kỹ thuật các mã 30x30 tại kho TTI

| Mã sản phẩm | Phân cấp tải | Độ dày thành | Trọng lượng lý thuyết | Đường kính lỗ tâm | Phù hợp nhất cho |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 30x30A | Nhẹ (Tiết kiệm) | ~1.4 mm | ~0.65 kg/m | Taro M8 | Khung tủ mica che bụi, vách ngăn nhẹ, khung đèn |
| 30x30AB | Trung bình | ~1.6 mm | ~0.73 kg/m | Taro M8 | Bàn thao tác điện tử tải nhẹ, kệ bảng SOP |
| 30x30B | Tiêu chuẩn | ~1.8 mm | ~0.80 kg/m | Taro M8 | Bàn thao tác đa năng, xe đẩy, khung máy nhẹ |
| 30x30H1.8 | Gia cường (Heavy) | ~1.8–2.0 mm | ~0.95+ kg/m | Taro M8 | Khung máy tự động cỡ nhỏ, điểm chịu rung & va đập |

## 3 nguyên tắc chọn đúng mã 30x30 không bị lãng phí

1. **Khung che chắn, tủ mica, khung bảng hiển thị:** Chọn **30x30A** hoặc **30x30AB**. Không cần dùng dòng H dày nặng vừa tốn tiền nhôm vừa tăng trọng lượng tổng thể.
2. **Bàn thao tác công nhân dài 1.2m – 1.8m:** Chọn **30x30B** làm chân bàn kết hợp thanh giằng **30x60B** nếu mặt bàn chịu tải 80–150 kg.
3. **Khung gá thiết bị có motor/xi-lanh khí nén rung nhẹ:** Chọn **30x30H1.8** hoặc nâng cấp hẳn lên [Nhôm Định Hình Hệ 40](/nhom-dinh-hinh/he-40) để đảm bảo độ ổn định lâu dài.

## Phụ kiện dùng chung hoàn toàn cho tất cả mã 30x30

Tất cả các mã 30x30A, 30x30AB, 30x30B và 30x30H tại TTI đều dùng chung hệ sinh thái phụ kiện **rãnh 8mm**:
- Con trượt bi rãnh 8 (M5 / M6 / M8) hoặc con trượt lá chữ T
- Ke góc nhôm đúc 3030 kèm bu-lông lục giác chìm M6×12
- Nẹp cao su che rãnh 8mm (màu đen / xám / xanh) và nắp bịt đầu nhựa 30x30

Xem toàn bộ 18 mã trong [Danh mục Nhôm Định Hình Hệ 30](/nhom-dinh-hinh/he-30) hoặc gửi danh sách cắt tại [Bảng cắt báo giá 1D](/bang-cat-bao-gia).`,
  },
  {
    slug: "huong-dan-chon-nhom-dinh-hinh-40x40-40x80-khung-may-bang-tai",
    title: "Hướng dẫn chọn Nhôm Định Hình 40x40 & 40x80 cho khung máy, băng tải tải nặng",
    excerpt:
      "Kinh nghiệm thiết kế kết cấu khung máy tự động hóa, băng tải PVC/con lăn bằng nhôm 40x40B, 40x40H, 40x80B và 40x80H tránh võng dầm và tối ưu mối ghép ke góc.",
    category: "ky-thuat",
    coverImage: "/images/factory/tti-bundles-4080b.jpg",
    relatedSkus: ["40x40B", "40x40H", "40x80B", "40x80H", "60x60H", "80x80H2.5"],
    metaTitle: "Chọn Nhôm Định Hình 40x40 & 40x80 Làm Khung Máy, Băng Tải | TTI",
    metaDescription:
      "Tư vấn kỹ thuật chọn nhôm 40x40B, 40x40H, 40x80B, 40x80H cho khung máy tự động hóa và băng tải công nghiệp. Hàng sẵn kho Biên Hòa, cắt ±0.5mm.",
    readingMinutes: 6,
    content: `## Khi nào bắt buộc dùng Nhôm Định Hình Hệ 40 thay vì Hệ 30?

Khi nhịp dầm ngang vượt quá **1.5 mét**, tải trọng đặt trên khung lớn hơn **150 kg**, hoặc hệ thống có cơ cấu truyền động (động cơ băng tải, trục vít me, xi-lanh khí nén hành trình lớn), **Nhôm Hệ 40 (rãnh 8mm)** là tiêu chuẩn bắt buộc để đảm bảo độ cứng xoắn và hạn chế rung lắc.

## Lựa chọn giữa 40x40 và 40x80 theo vị trí chịu lực

### 1. Cột đứng và khung bao máy tự động
- **40x40F / 40x40B (dày 1.5 – 2.0mm):** Tối ưu cho khung bao an toàn (Safety Fence), bàn thao tác nặng, kệ để khay hàng tải trung bình.
- **40x40H (dày 2.4mm, ~1.72 kg/m):** Dùng cho trụ chính máy lắp ráp tự động, giá đỡ cánh tay robot nhỏ, khung máy kiểm tra AOI/Vision cần độ ổn định cao không rung.

### 2. Dầm ngang băng tải & khung chịu uốn nhịp dài
- **40x80B / 40x80H (6 rãnh T chuẩn 8mm):** Mô-men quán tính chống uốn theo phương đứng (cạnh 80mm đặt đứng) **lớn gấp ~4 lần** so với 40x40.
- Đây là lựa chọn số 1 để làm **vai băng tải PVC, băng tải con lăn, khung chân máy đóng gói** có chiều dài 2m – 6m.

### 3. Kết cấu siêu nặng (> 500 kg)
- Nên kết hợp **40x80H** làm dầm ngang và **80x80H2.5** hoặc **80x80H4.0** làm cột trụ đứng, bắt chân tăng chỉnh đế thép chịu tải M12/M16.

## Lưu ý gia công tăng độ cứng mối nối Hệ 40

- **Khoan lỗ luồn lục giác bắt góc âm (Hidden Connector):** Giúp khung máy thẩm mỹ, dễ lắp tấm mica/nhôm phẳng khít mà không cấn ke góc ngoài.
- **Taro ren lỗ tâm đầu thanh (M8 / M10):** Xưởng TTI hỗ trợ taro trực tiếp 2 đầu cây nhôm để lắp ngay chân tăng chỉnh hoặc bánh xe chịu tải.
- **Ke góc nhôm đúc 4040 / 4080:** Luôn dùng ke góc có chốt định vị chống xoay cho các vị trí chân bàn và vai băng tải.

Khám phá toàn bộ 33 mã trong [Danh mục Nhôm Định Hình Hệ 40](/nhom-dinh-hinh/he-40) có sẵn tại kho Biên Hòa.`,
  },
  {
    slug: "cach-chon-con-truot-bi-ke-goc-phu-kien-ranh-6-8-10",
    title: "Cách chọn Con Trượt Bi, Ke Góc & Phụ Kiện chuẩn theo Rãnh 6mm, 8mm, 10mm",
    excerpt:
      "Hướng dẫn tra nhanh phụ kiện nhôm định hình tránh mua nhầm cỡ rãnh: phân biệt con trượt bi, con trượt lá, ke góc đúc 2020/3030/4040/4545, bản lề và chân tăng chỉnh.",
    category: "phu-kien",
    coverImage: "/images/factory/tti-sliding-nuts-nv30.jpg",
    relatedSkus: ["20x20", "30x30B", "40x40B", "45x45"],
    metaTitle: "Cách Chọn Con Trượt Bi, Ke Góc & Phụ Kiện Rãnh 6, 8, 10mm | TTI",
    metaDescription:
      "Bảng tra cứu phụ kiện nhôm định hình theo kích thước rãnh T 6mm, 8mm, 10mm: con trượt bi M4/M5/M6/M8, ke góc 2020/3030/4040/4545, nẹp rãnh, bản lề.",
    readingMinutes: 5,
    content: `## Sai lầm phổ biến nhất khi đặt mua phụ kiện nhôm định hình

Rất nhiều đơn vị đặt đúng mã nhôm nhưng lại **nhầm cỡ rãnh phụ kiện** — ví dụ nhôm **40x40 tiêu chuẩn Việt Nam / Nhật (JIS)** dùng **rãnh 8mm**, trong khi nhôm **45x45 / 40x40 chuẩn EU rãnh lớn** lại dùng **rãnh 10mm**. Mua nhầm rãnh dẫn đến con trượt bị lỏng không bám gờ hoặc không nhét lọt vào khe nhôm.

## Bảng đối chiếu Hệ nhôm — Cỡ rãnh — Phụ kiện đồng bộ

| Hệ nhôm | Cỡ rãnh T | Con trượt bi tương thích | Ke góc tiêu chuẩn | Bu-lông thông dụng |
| :--- | :--- | :--- | :--- | :--- |
| Hệ 15 & Hệ 20 (20x20, 20x40) | Rãnh 6mm | Con trượt bi rãnh 6 (M4 / M5) | Ke góc 2020 | M5 × 10 |
| Hệ 30 (30x30, 30x60) | Rãnh 8mm | Con trượt bi rãnh 8 (M5 / M6 / M8) | Ke góc 3030 | M6 × 12 |
| Hệ 40 (40x40, 40x80) | Rãnh 8mm | Con trượt bi rãnh 8 (M6 / M8) | Ke góc 4040 / 4080 | M8 × 16 |
| Hệ 45 & Hệ 50 (45x45, 50x50) | Rãnh 10mm | Con trượt bi rãnh 10 (M8 / M10) | Ke góc 4545 | M8 × 18 / M10 |
| Hệ 60 & Hệ 80 (60x60, 80x80) | Rãnh 8mm / 10mm | Con trượt bi rãnh 8 (M8) | Ke góc 4040 / 4080 / bản mã | M8 × 16 |

## Khi nào dùng Con trượt bi vs. Con trượt lá (T-Nut)?

- **Con trượt bi (có lò xo bi phía sau):** Lắp được trực tiếp từ **mặt ngoài khe rãnh** ở bất kỳ vị trí nào kể cả khi khung đã lắp kín hai đầu. Viên bi giữ con trượt đứng yên trên thanh đứng, không bị tụt xuống — cực kỳ tiện khi thi công.
- **Con trượt lá / búa xoay:** Chi phí kinh tế hơn khi lắp số lượng lớn, phù hợp lắp trước từ đầu thanh hoặc xoay 90° khi siết bu-lông.

## Mẹo tính số lượng phụ kiện nhanh theo dự toán khung

- Mỗi **1 góc vuông** dùng ke góc ngoài cần: \`1 Ke góc + 2 Con trượt bi + 2 Bu-lông lục giác chìm\`.
- **Nẹp che rãnh (mét):** Tính tổng chiều dài các rãnh lộ thiên cần chống bụi và đi dây cảm biến (nên dự phòng thêm 5–10%).
- **Nắp bịt đầu nhựa:** Đếm đúng số đầu thanh nhôm để hở tránh sắc cạnh và tăng thẩm mỹ xưởng.

Xem chi tiết toàn bộ [17 mã Phụ kiện đồng bộ sẵn kho TTI](/phu-kien) — mỗi mã đều tự động liệt kê các thanh nhôm tương thích.`,
  },
  {
    slug: "huong-dan-toi-uu-cat-nhom-cay-6m-mach-cat-5mm",
    title: "Hướng dẫn tối ưu cắt nhôm cây 6m giảm hao hụt (tính mạch cắt lưỡi cưa 5mm)",
    excerpt:
      "Cách xếp đoạn cắt 1D (First-Fit Decreasing) cho cây nhôm nguyên 6000mm có trừ chuẩn mạch cắt lưỡi cưa 5mm, giúp giảm 8–15% phôi dư thừa cho đơn hàng dự án.",
    category: "huong-dan",
    coverImage: "/images/factory/tti-bandsaw-cutting.jpg",
    relatedSkus: ["30x30B", "40x40B", "40x80B", "45x45"],
    metaTitle: "Hướng Dẫn Tính Cây Nhôm 6m & Tối Ưu Mạch Cắt 5mm | TTI Việt Nam",
    metaDescription:
      "Cách tính số cây nguyên 6000mm và tối ưu sơ đồ cắt 1D có tính mạch cắt lưỡi cưa 5mm. Dùng miễn phí công cụ xếp cắt trực tuyến của TTI Việt Nam.",
    readingMinutes: 5,
    content: `## Sai lầm phổ biến khi tính số cây nhôm 6m bằng phép chia tổng mét

Nhiều đơn vị chỉ lấy \`Tổng mét dài / 6\` rồi làm tròn lên. Cách tính này **thường bị thiếu cây hoặc hụt 5–15mm ở đoạn cuối** vì bỏ qua 2 yếu tố thực tế tại xưởng cắt:

1. **Độ dày mạch cắt lưỡi cưa hợp kim = 5mm / lần cắt:** Nếu 1 cây 6000mm cắt ra 6 đoạn dài 1000mm, bạn mất thêm \`5 mạch cắt × 5mm = 25mm\` → đoạn thứ 6 thực tế chỉ còn **975mm** (không đủ 1000mm!).
2. **Đoạn dư ngắn không thể ghép nối:** Ví dụ cần cắt 4 đoạn dài 2200mm: mỗi cây 6000mm chỉ cắt tối đa được **2 đoạn** (dư 1595mm), nên 4 đoạn bắt buộc dùng **2 cây nguyên** chứ không phải \`8.8 / 6 = 1.47\`.

## Thuật toán xếp cắt 1D tự động ngay trên website TTI

Xưởng cắt TTI Việt Nam tích hợp sẵn [Công cụ Bảng Cắt 1D & Tính Cây 6m miễn phí](/bang-cat-bao-gia) áp dụng thuật toán **First-Fit Decreasing (FFD)** với thông số máy cắt thực tế:

- **Chiều dài phôi tiêu chuẩn:** \`6000mm\` (6 mét)
- **Mạch cắt lưỡi cưa cố định:** \`5mm\` mỗi đường cắt
- **Hiển thị trực quan từng cây:** Các đoạn sử dụng tô màu xanh lá, đoạn dư cuối cây cảnh báo màu đỏ nhạt kèm **Hiệu suất sử dụng phôi (%)**.

## 3 mẹo nhỏ giúp kỹ sư giảm tối đa nhôm dư thừa (DE)

1. **Điều chỉnh kích thước bản vẽ 10–20mm nếu không bắt buộc:** Thay vì thiết kế chiều dài bàn đúng \`1500mm\` (cây 6m chỉ cắt được 3 đoạn, dư 1485mm), hãy thiết kế \`1490mm\` — 1 cây 6000mm cắt tròn **4 đoạn**, tiết kiệm ngay **25% lượng nhôm**!
2. **Gom chung các đoạn ngắn (200–500mm) vào cùng mã SKU:** Hệ thống 1D sẽ tự nhét đoạn ngắn vào phần dư của các đoạn dài 1500–2500mm.
3. **Đặt cắt hoàn thiện trực tiếp tại xưởng TTI Biên Hòa:** Máy cắt nhôm công nghiệp CNC tại TTI cắt vuông góc 90° dung sai **±0.5mm**, đóng bó đánh mã từng vị trí lắp ráp giúp đội kỹ thuật lắp ngay tại công trình mà không phải mang máy cắt theo.`,
  },
  {
    slug: "nhom-hop-kim-6063-t5-anode-mo-bac-tieu-chuan-chat-luong",
    title: "Nhôm hợp kim 6063-T5 & Anode mờ bạc là gì? Tiêu chuẩn kiểm tra chất lượng kho TTI",
    excerpt:
      "Giải thích rõ thành phần hợp kim 6063-T5, độ cứng nhiệt luyện T5, lớp phủ Anode hóa chống oxy hóa và 4 tiêu chí kiểm tra chất lượng nhôm trước khi nhập kho nhà máy.",
    category: "ky-thuat",
    coverImage: "/images/factory/tti-qc-measure.jpg",
    relatedSkus: ["30x30B", "40x40B", "40x40H", "45x45", "80x80H2.5"],
    metaTitle: "Nhôm 6063-T5 & Anode Mờ Bạc Là Gì? Tiêu Chuẩn Kiểm Tra | TTI",
    metaDescription:
      "Tìm hiểu tiêu chuẩn nhôm định hình 6063-T5, độ cứng T5, lớp Anode mờ bạc chống ăn mòn và quy trình kiểm tra QC tại kho TTI Việt Nam Biên Hòa.",
    readingMinutes: 5,
    content: `## Hợp kim nhôm 6063-T5 nghĩa là gì?

Trên các bản vẽ cơ khí công nghiệp, **6063-T5** là ký hiệu tiêu chuẩn quốc tế (ASTM / JIS / GB) cho dòng nhôm định hình chuyên dụng:

- **6063:** Nhôm hợp kim hệ **Al-Mg-Si** (chứa Magie ~0.45–0.9% và Silic ~0.2–0.6%). Sự kết hợp này tạo khả năng ép đùn biên dạng rãnh T sắc nét, bề mặt cực mịn để xử lý Anode và độ bền chống ăn mòn vượt trội trong môi trường nhà xưởng.
- **T5:** Trạng thái xử lý nhiệt — thanh nhôm sau khi ép đùn ở nhiệt độ cao được làm nguội cưỡng bức bằng gió rồi đưa vào lò **hóa già nhân tạo** giúp đạt độ cứng cơ học ổn định (**độ cứng Webster ≥ 8–12 HW**, giới hạn bền kéo ~185–215 MPa).

## Lớp bề mặt Anode mờ bạc (Silver Matte Anodized) có tác dụng gì?

Khác với sơn tĩnh điện chỉ phủ bên ngoài dễ bong tróc khi va đập, **Anode hóa (Anodizing)** là quá trình điện phân biến đổi trực tiếp lớp bề mặt nhôm thành lớp oxit nhôm (**Al₂O₃**) siêu cứng gắn liền với kim loại nền:

- **Chống oxy hóa & ăn mòn hóa chất nhẹ:** Giữ màu bạc đồng đều nhiều năm trong môi trường ẩm, phòng sạch (Cleanroom) hoặc nhà máy thực phẩm.
- **Tăng độ cứng chống trầy xước:** Hạn chế vết xước khi trượt con trượt bi và gá lắp phụ kiện nhiều lần.
- **Cách điện bề mặt & thẩm mỹ cao:** Phù hợp tuyệt đối với xưởng lắp ráp linh kiện điện tử và dây chuyền FDI Nhật Bản / Hàn Quốc / Châu Âu.

## 4 bước kiểm tra QC trước khi xuất kho tại TTI Việt Nam

Mỗi lô nhôm nhập kho và xuất cắt tại [Kho xưởng TTI Việt Nam — Biên Hòa, Đồng Nai](/gioi-thieu) đều được kiểm soát nghiêm ngặt:

1. **Đo kiểm kích thước mặt cắt & độ dày vách bằng thước kẹp điện tử** (đảm bảo rãnh 6/8/10mm lắp lọt mượt con trượt tiêu chuẩn).
2. **Kiểm tra độ thẳng & độ xoắn trên cây 6m:** Loại bỏ thanh cong vênh trước khi đưa lên máy cắt.
3. **Kiểm tra màu Anode đồng nhất giữa các bó hàng** để khung máy sau khi lắp không bị lệch tông màu.
4. **Cắt CNC dung sai ±0.5mm & quấn màng PE từng bó** bảo vệ lớp Anode nguyên vẹn trong quá trình vận chuyển xe tải đến các KCN Đồng Nai, Bình Dương, TP.HCM và toàn quốc.`,
  },
];
