import { Resend } from "resend";
import { COMPANY_INFO } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";

interface QuoteEmailItem {
  itemType: string;
  profileSku: string;
  profileName?: string | null;
  cutLengthMm: number;
  quantity: number;
  unit: string;
  machiningNote?: string | null;
  totalMeters: number;
  estimatedWeightKg: number;
}

interface QuoteEmailPayload {
  quoteCode: string;
  customerName: string;
  companyName?: string | null;
  phone: string;
  email?: string | null;
  shippingAddress?: string | null;
  note?: string | null;
  attachmentUrl?: string | null;
  totalMeters: number;
  estimatedWeightKg: number;
  items: QuoteEmailItem[];
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendQuoteNotificationEmail(payload: QuoteEmailPayload) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.QUOTE_RECEIVER_EMAIL || COMPANY_INFO.quoteEmail;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "TTI Báo Giá <onboarding@resend.dev>";

  const profileRows = payload.items
    .map((item, idx) => {
      const isProfile = item.itemType === "PROFILE";
      const estimatedBars = isProfile && item.totalMeters > 0 ? Math.ceil(item.totalMeters / 6) : 0;
      return `
        <tr style="border-bottom:1px solid #E2E8F0;">
          <td style="padding:10px 8px;text-align:center;color:#475569;">${idx + 1}</td>
          <td style="padding:10px 8px;font-weight:600;color:#0F172A;">
            ${escapeHtml(item.profileSku)}
            ${item.profileName ? `<div style="font-size:12px;font-weight:400;color:#64748B;">${escapeHtml(item.profileName)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;">
            ${isProfile ? `${formatNumber(item.cutLengthMm, 0)} mm` : "Phụ kiện"}
          </td>
          <td style="padding:10px 8px;text-align:right;font-weight:600;">
            ${formatNumber(item.quantity, 0)} ${escapeHtml(item.unit)}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;">
            ${isProfile ? `${formatNumber(item.totalMeters, 2)} m` : "—"}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;">
            ${isProfile ? `${estimatedBars} cây` : "—"}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;">
            ${item.estimatedWeightKg > 0 ? `${formatNumber(item.estimatedWeightKg, 2)} kg` : "—"}
          </td>
          <td style="padding:10px 8px;color:#334155;">
            ${item.machiningNote ? escapeHtml(item.machiningNote) : "—"}
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:820px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;">
      <div style="background:#002F6C;color:#FFFFFF;padding:20px 24px;">
        <div style="font-size:12px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">
          ${COMPANY_INFO.name}
        </div>
        <h1 style="margin:6px 0 0;font-size:20px;">
          YÊU CẦU BÁO GIÁ & BẢNG CẮT NHÔM MỚI: ${escapeHtml(payload.quoteCode)}
        </h1>
      </div>

      <div style="padding:20px 24px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr>
            <td style="padding:4px 0;width:160px;color:#475569;">Khách hàng:</td>
            <td style="padding:4px 0;font-weight:600;color:#0F172A;">${escapeHtml(payload.customerName)}</td>
            <td style="padding:4px 0;width:140px;color:#475569;">SĐT / Zalo:</td>
            <td style="padding:4px 0;font-weight:700;color:#0A6ED1;">${escapeHtml(payload.phone)}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#475569;">Công ty:</td>
            <td style="padding:4px 0;color:#0F172A;">${payload.companyName ? escapeHtml(payload.companyName) : "Khách hàng doanh nghiệp"}</td>
            <td style="padding:4px 0;color:#475569;">Email:</td>
            <td style="padding:4px 0;color:#0F172A;">${payload.email ? escapeHtml(payload.email) : "—"}</td>
          </tr>
          <tr>
            <td style="padding:4px 0;color:#475569;">Địa chỉ giao hàng:</td>
            <td colspan="3" style="padding:4px 0;color:#0F172A;">${payload.shippingAddress ? escapeHtml(payload.shippingAddress) : "Chưa cung cấp"}</td>
          </tr>
          ${
            payload.note
              ? `<tr>
                  <td style="padding:4px 0;color:#475569;">Ghi chú kỹ thuật:</td>
                  <td colspan="3" style="padding:4px 0;color:#0F172A;">${escapeHtml(payload.note)}</td>
                </tr>`
              : ""
          }
          ${
            payload.attachmentUrl
              ? `<tr>
                  <td style="padding:4px 0;color:#475569;">File đính kèm:</td>
                  <td colspan="3" style="padding:4px 0;"><a href="${escapeHtml(payload.attachmentUrl)}" style="color:#004C97;">Tải bản vẽ / danh sách đính kèm</a></td>
                </tr>`
              : ""
          }
        </table>
      </div>

      <div style="padding:20px 24px;">
        <h2 style="margin:0 0 12px;font-size:16px;color:#0F172A;">Chi tiết bảng cắt nhôm & phụ kiện</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #CBD5E1;">
          <thead>
            <tr style="background:#F1F5F9;border-bottom:2px solid #CBD5E1;color:#0F172A;">
              <th style="padding:10px 8px;text-align:center;">STT</th>
              <th style="padding:10px 8px;text-align:left;">Mã nhôm / Phụ kiện</th>
              <th style="padding:10px 8px;text-align:right;">Chiều dài cắt</th>
              <th style="padding:10px 8px;text-align:right;">SL</th>
              <th style="padding:10px 8px;text-align:right;">Tổng mét</th>
              <th style="padding:10px 8px;text-align:right;">Ước lượng cây 6m*</th>
              <th style="padding:10px 8px;text-align:right;">Trọng lượng</th>
              <th style="padding:10px 8px;text-align:left;">Gia công / Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            ${profileRows}
          </tbody>
          <tfoot>
            <tr style="background:#F8FAFC;font-weight:700;border-top:2px solid #004C97;">
              <td colspan="4" style="padding:12px 8px;text-align:right;">TỔNG CỘNG ƯỚC TÍNH:</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;color:#004C97;">${formatNumber(payload.totalMeters, 2)} m</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;">—</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;color:#0A6ED1;">${formatNumber(payload.estimatedWeightKg, 2)} kg</td>
              <td style="padding:12px 8px;font-size:11px;font-weight:400;color:#64748B;">*Chưa tính hao hụt mạch cắt 5mm</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div style="padding:16px 24px;background:#F1F5F9;font-size:12px;color:#475569;border-top:1px solid #E2E8F0;">
        <strong>${COMPANY_INFO.name}</strong> — MST: ${COMPANY_INFO.taxCode}<br/>
        Địa chỉ: ${COMPANY_INFO.address}<br/>
        Hotline/Zalo: ${COMPANY_INFO.hotlines[0].phone} (${COMPANY_INFO.hotlines[0].label}) | ${COMPANY_INFO.hotlines[1].phone} (${COMPANY_INFO.hotlines[1].label})
      </div>
    </div>
  `;

  if (!apiKey) {
    console.warn(
      `[Resend] RESEND_API_KEY chưa được cấu hình. Bỏ qua gửi email thật cho đơn ${payload.quoteCode} -> ${toEmail}`
    );
    return { sent: false, skipped: true };
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [toEmail],
    replyTo: payload.email || undefined,
    subject: `[Báo giá Nhôm Định Hình] ${payload.quoteCode} - ${payload.companyName || payload.customerName}`,
    html,
  });

  if (error) {
    console.error("[Resend] Lỗi gửi email báo giá:", error);
    return { sent: false, error };
  }

  return { sent: true, id: data?.id };
}

/**
 * 2. Auto-acknowledgement email sent to Customer immediately after submitting a quote request
 */
export async function sendCustomerQuoteReceiptEmail(
  payload: QuoteEmailPayload
) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipient = payload.email?.trim();
  if (!apiKey || !recipient) {
    return { sent: false, skipped: true };
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "TTI Báo Giá <baogia@ttivn.com.vn>";
  const replyToEmail = process.env.QUOTE_RECEIVER_EMAIL || COMPANY_INFO.quoteEmail;

  const itemRows = payload.items
    .map((item, idx) => {
      const isProfile = item.itemType === "PROFILE";
      return `
        <tr style="border-bottom:1px solid #E2E8F0;">
          <td style="padding:9px 8px;text-align:center;color:#475569;">${idx + 1}</td>
          <td style="padding:9px 8px;font-weight:600;color:#0F172A;">
            ${escapeHtml(item.profileSku)}
            ${item.profileName ? `<div style="font-size:12px;font-weight:400;color:#64748B;">${escapeHtml(item.profileName)}</div>` : ""}
          </td>
          <td style="padding:9px 8px;text-align:right;font-family:monospace;">
            ${isProfile ? `${formatNumber(item.cutLengthMm, 0)} mm` : "Phụ kiện"}
          </td>
          <td style="padding:9px 8px;text-align:right;font-weight:600;">
            ${formatNumber(item.quantity, 0)} ${escapeHtml(item.unit)}
          </td>
          <td style="padding:9px 8px;text-align:right;font-family:monospace;">
            ${isProfile ? `${formatNumber(item.totalMeters, 2)} m` : "—"}
          </td>
          <td style="padding:9px 8px;color:#334155;">
            ${item.machiningNote ? escapeHtml(item.machiningNote) : "—"}
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:760px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;">
      <div style="background:#002F6C;color:#FFFFFF;padding:22px 24px;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#99CCFF;font-weight:700;">
          ${COMPANY_INFO.name}
        </div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;">
          Xác nhận đã tiếp nhận yêu cầu báo giá ${escapeHtml(payload.quoteCode)}
        </h1>
      </div>

      <div style="padding:20px 24px;font-size:14px;line-height:1.6;color:#1E293B;">
        <p style="margin:0 0 10px;">
          Kính gửi <strong>${escapeHtml(payload.customerName)}</strong>${payload.companyName ? ` (${escapeHtml(payload.companyName)})` : ""},
        </p>
        <p style="margin:0 0 12px;">
          Cảm ơn Quý khách đã gửi yêu cầu báo giá Nhôm Định Hình Công Nghiệp &amp; Phụ Kiện tại <strong>${COMPANY_INFO.shortName}</strong>.
          Phòng Kinh Doanh của chúng tôi đã tiếp nhận đơn <strong>${escapeHtml(payload.quoteCode)}</strong> và sẽ kiểm tra tồn kho, tối ưu cây nguyên 6m rồi gửi <strong>Bảng Báo Giá VAT chi tiết trong 15–30 phút</strong> (giờ hành chính).
        </p>
      </div>

      ${
        payload.items.length > 0
          ? `<div style="padding:0 24px 20px;">
              <h2 style="margin:0 0 10px;font-size:15px;color:#002F6C;">Tóm tắt danh sách Quý khách đã gửi</h2>
              <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #CBD5E1;">
                <thead>
                  <tr style="background:#F4F7FB;border-bottom:2px solid #CBD5E1;color:#002F6C;">
                    <th style="padding:9px 8px;text-align:center;">STT</th>
                    <th style="padding:9px 8px;text-align:left;">Mã nhôm / Phụ kiện</th>
                    <th style="padding:9px 8px;text-align:right;">Dài cắt</th>
                    <th style="padding:9px 8px;text-align:right;">SL</th>
                    <th style="padding:9px 8px;text-align:right;">Tổng mét</th>
                    <th style="padding:9px 8px;text-align:left;">Gia công</th>
                  </tr>
                </thead>
                <tbody>${itemRows}</tbody>
                <tfoot>
                  <tr style="background:#F8FAFC;font-weight:700;border-top:2px solid #004C97;">
                    <td colspan="4" style="padding:10px 8px;text-align:right;">TỔNG ƯỚC TÍNH:</td>
                    <td style="padding:10px 8px;text-align:right;font-family:monospace;color:#004C97;">${formatNumber(payload.totalMeters, 2)} m</td>
                    <td style="padding:10px 8px;font-family:monospace;color:#0A6ED1;">~${formatNumber(payload.estimatedWeightKg, 2)} kg</td>
                  </tr>
                </tfoot>
              </table>
            </div>`
          : ""
      }

      <div style="margin:0 24px 20px;padding:14px 16px;background:#F4F7FB;border:1px solid #C6DCF4;border-radius:8px;font-size:13px;color:#1E293B;">
        <div style="font-weight:700;color:#002F6C;margin-bottom:6px;">Cần báo giá gấp hoặc gửi thêm bản vẽ CAD / Excel?</div>
        <div>
          • Hotline / Zalo 1: <strong style="color:#004C97;">${COMPANY_INFO.hotlines[0].phone} (${COMPANY_INFO.hotlines[0].label})</strong><br/>
          • Hotline / Zalo 2: <strong style="color:#004C97;">${COMPANY_INFO.hotlines[1].phone} (${COMPANY_INFO.hotlines[1].label})</strong><br/>
          • Hoặc trả lời trực tiếp email này (Reply) để gửi bổ sung bản vẽ.
        </div>
      </div>

      <div style="padding:16px 24px;background:#F1F5F9;font-size:12px;color:#475569;border-top:1px solid #E2E8F0;">
        <strong>${COMPANY_INFO.name}</strong> — MST: ${COMPANY_INFO.taxCode}<br/>
        Kho &amp; Xưởng cắt: ${COMPANY_INFO.address}<br/>
        Website: <a href="https://ttivn.com.vn" style="color:#004C97;">https://ttivn.com.vn</a>
      </div>
    </div>
  `;

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [recipient],
    replyTo: replyToEmail,
    subject: `[${COMPANY_INFO.shortName}] Xác nhận tiếp nhận yêu cầu báo giá ${payload.quoteCode}`,
    html,
  });

  if (error) {
    console.error("[Resend] Lỗi gửi email xác nhận cho khách:", error);
    return { sent: false, error };
  }

  return { sent: true, id: data?.id };
}

export interface OfficialQuoteEmailPayload {
  quoteCode: string;
  recipientEmail: string;
  customerName: string;
  companyName?: string | null;
  phone: string;
  shippingAddress?: string | null;
  quotedBy?: string | null;
  customMessage?: string | null;
  vatRate: number;
  shippingFeeVnd: number;
  discountVnd: number;
  subtotalVnd: number;
  vatAmountVnd: number;
  grandTotalVnd: number;
  totalMeters: number;
  estimatedWeightKg: number;
  items: Array<{
    itemType: string;
    profileSku: string;
    profileName?: string | null;
    cutLengthMm: number;
    quantity: number;
    unit: string;
    machiningNote?: string | null;
    totalMeters: number;
    estimatedWeightKg: number;
    pricingMode: string;
    unitPriceVnd: number;
    machiningFeeVnd: number;
    lineTotalVnd: number;
  }>;
}

/**
 * 3. Official B2B Priced Quotation Email sent from /admin/quotes to Customer (CCs company email)
 */
export async function sendOfficialQuoteToCustomerEmail(
  payload: OfficialQuoteEmailPayload
) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return {
      sent: false,
      error: "RESEND_API_KEY chưa được cấu hình trên máy chủ.",
    };
  }

  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "TTI Báo Giá <baogia@ttivn.com.vn>";
  const companyEmail = process.env.QUOTE_RECEIVER_EMAIL || COMPANY_INFO.quoteEmail;
  const quoteDate = new Date().toLocaleDateString("vi-VN");

  const rowsHtml = payload.items
    .map((item, idx) => {
      const isProfile = item.itemType === "PROFILE";
      const unitLabel = !isProfile
        ? item.unit
        : item.pricingMode === "PER_KG"
        ? "kg"
        : item.pricingMode === "PER_UNIT"
        ? "đoạn"
        : "mét";

      const specLine = isProfile
        ? `Cắt ${formatNumber(item.cutLengthMm, 0)}mm × ${formatNumber(item.quantity, 0)} đoạn (${formatNumber(item.totalMeters, 2)}m • ~${formatNumber(item.estimatedWeightKg, 2)}kg)`
        : `Số lượng: ${formatNumber(item.quantity, 0)} ${escapeHtml(item.unit)}`;

      return `
        <tr style="border-bottom:1px solid #E2E8F0;">
          <td style="padding:10px 8px;text-align:center;color:#475569;">${idx + 1}</td>
          <td style="padding:10px 8px;">
            <div style="font-weight:700;color:#002F6C;">${escapeHtml(item.profileSku)}${item.profileName ? ` — ${escapeHtml(item.profileName)}` : ""}</div>
            <div style="font-size:12px;color:#475569;margin-top:2px;">${specLine}</div>
            ${item.machiningNote ? `<div style="font-size:11px;color:#0A6ED1;margin-top:2px;">Gia công: ${escapeHtml(item.machiningNote)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;white-space:nowrap;">
            ${formatNumber(item.unitPriceVnd, 0)} đ/${unitLabel}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;white-space:nowrap;color:#475569;">
            ${item.machiningFeeVnd > 0 ? `${formatNumber(item.machiningFeeVnd, 0)} đ` : "—"}
          </td>
          <td style="padding:10px 8px;text-align:right;font-family:monospace;font-weight:700;color:#0F172A;white-space:nowrap;">
            ${formatNumber(item.lineTotalVnd, 0)} đ
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:820px;margin:0 auto;background:#FFFFFF;border:1px solid #CBD5E1;">
      <div style="background:#002F6C;color:#FFFFFF;padding:24px;">
        <div style="font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#99CCFF;font-weight:700;">
          ${COMPANY_INFO.name} • MST: ${COMPANY_INFO.taxCode}
        </div>
        <h1 style="margin:6px 0 0;font-size:21px;line-height:1.3;">
          BẢNG BÁO GIÁ NHÔM ĐỊNH HÌNH &amp; PHỤ KIỆN — ${escapeHtml(payload.quoteCode)}
        </h1>
        <div style="margin-top:6px;font-size:12px;color:#DCE8F7;">
          Ngày lập: ${quoteDate} &nbsp;|&nbsp; Hiệu lực báo giá: 07 ngày &nbsp;|&nbsp; Người báo giá: ${escapeHtml(payload.quotedBy || "Phòng Kinh Doanh TTI")}
        </div>
      </div>

      <div style="padding:18px 24px;background:#F8FAFC;border-bottom:1px solid #E2E8F0;font-size:13.5px;color:#1E293B;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:3px 0;width:130px;color:#475569;">Kính gửi:</td>
            <td style="padding:3px 0;font-weight:700;color:#002F6C;">${escapeHtml(payload.companyName || payload.customerName)}</td>
            <td style="padding:3px 0;width:110px;color:#475569;">SĐT / Zalo:</td>
            <td style="padding:3px 0;font-weight:600;">${escapeHtml(payload.phone)}</td>
          </tr>
          <tr>
            <td style="padding:3px 0;color:#475569;">Người liên hệ:</td>
            <td style="padding:3px 0;font-weight:600;">${escapeHtml(payload.customerName)}</td>
            <td style="padding:3px 0;color:#475569;">Địa chỉ giao:</td>
            <td style="padding:3px 0;">${payload.shippingAddress ? escapeHtml(payload.shippingAddress) : "Theo thỏa thuận"}</td>
          </tr>
        </table>
      </div>

      ${
        payload.customMessage
          ? `<div style="margin:18px 24px 0;padding:12px 16px;background:#E6F0FA;border-left:4px solid #004C97;font-size:13.5px;line-height:1.55;color:#002F6C;">
              ${escapeHtml(payload.customMessage).replace(/\n/g, "<br/>")}
            </div>`
          : ""
      }

      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #CBD5E1;">
          <thead>
            <tr style="background:#F4F7FB;border-bottom:2px solid #004C97;color:#002F6C;">
              <th style="padding:10px 8px;text-align:center;width:44px;">STT</th>
              <th style="padding:10px 8px;text-align:left;">Mã sản phẩm &amp; Quy cách cắt</th>
              <th style="padding:10px 8px;text-align:right;">Đơn giá</th>
              <th style="padding:10px 8px;text-align:right;">Gia công</th>
              <th style="padding:10px 8px;text-align:right;">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <table style="width:100%;max-width:360px;margin:16px 0 0 auto;border-collapse:collapse;font-size:13.5px;">
          <tr>
            <td style="padding:6px 8px;color:#475569;">Tạm tính hàng hóa:</td>
            <td style="padding:6px 8px;text-align:right;font-family:monospace;font-weight:600;">${formatNumber(payload.subtotalVnd, 0)} đ</td>
          </tr>
          ${
            payload.discountVnd > 0
              ? `<tr>
                  <td style="padding:6px 8px;color:#15803D;">Chiết khấu thương mại:</td>
                  <td style="padding:6px 8px;text-align:right;font-family:monospace;font-weight:600;color:#15803D;">-${formatNumber(payload.discountVnd, 0)} đ</td>
                </tr>`
              : ""
          }
          <tr>
            <td style="padding:6px 8px;color:#475569;">Thuế GTGT (VAT ${payload.vatRate}%):</td>
            <td style="padding:6px 8px;text-align:right;font-family:monospace;font-weight:600;">${formatNumber(payload.vatAmountVnd, 0)} đ</td>
          </tr>
          ${
            payload.shippingFeeVnd > 0
              ? `<tr>
                  <td style="padding:6px 8px;color:#475569;">Phí vận chuyển:</td>
                  <td style="padding:6px 8px;text-align:right;font-family:monospace;font-weight:600;">${formatNumber(payload.shippingFeeVnd, 0)} đ</td>
                </tr>`
              : ""
          }
          <tr style="border-top:2px solid #002F6C;background:#E6F0FA;">
            <td style="padding:10px 8px;font-weight:800;color:#002F6C;">TỔNG THANH TOÁN:</td>
            <td style="padding:10px 8px;text-align:right;font-family:monospace;font-size:16px;font-weight:800;color:#002F6C;">
              ${formatNumber(payload.grandTotalVnd, 0)} VNĐ
            </td>
          </tr>
        </table>
      </div>

      <div style="margin:0 24px 20px;padding:14px 16px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;font-size:12.5px;line-height:1.6;color:#334155;">
        <div style="font-weight:700;color:#002F6C;margin-bottom:4px;">Điều kiện thương mại &amp; Giao hàng</div>
        • Chất lượng: Hợp kim nhôm <strong>6063-T5 Anode mờ bạc</strong>, dung sai cắt máy ±0.5mm, bọc màng PE đánh mã PO từng bó.<br/>
        • Hóa đơn: Xuất hóa đơn điện tử VAT đầy đủ (${COMPANY_INFO.invoiceEmail}).<br/>
        • Xác nhận đặt hàng: Quý khách vui lòng <strong>Trả lời (Reply) email này</strong> kèm PO hoặc liên hệ trực tiếp Zalo:
        <strong>${COMPANY_INFO.hotlines[0].phone} (${COMPANY_INFO.hotlines[0].label})</strong> |
        <strong>${COMPANY_INFO.hotlines[1].phone} (${COMPANY_INFO.hotlines[1].label})</strong>.
      </div>

      <div style="padding:16px 24px;background:#F1F5F9;font-size:12px;color:#475569;border-top:1px solid #E2E8F0;">
        <strong>${COMPANY_INFO.name}</strong> — MST: ${COMPANY_INFO.taxCode}<br/>
        Địa chỉ: ${COMPANY_INFO.address}<br/>
        Website: <a href="https://ttivn.com.vn" style="color:#004C97;">https://ttivn.com.vn</a>
      </div>
    </div>
  `;

  const resend = new Resend(apiKey);
  const ccList =
    companyEmail.toLowerCase() !== payload.recipientEmail.toLowerCase()
      ? [companyEmail]
      : undefined;

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: [payload.recipientEmail],
    cc: ccList,
    replyTo: companyEmail,
    subject: `[BÁO GIÁ] ${payload.quoteCode} — Nhôm Định Hình ${COMPANY_INFO.shortName}`,
    html,
  });

  if (error) {
    console.error("[Resend] Lỗi gửi email báo giá chính thức:", error);
    return {
      sent: false,
      error:
        typeof error === "object" && "message" in error
          ? String(error.message)
          : "Không thể gửi email qua Resend.",
    };
  }

  return { sent: true, id: data?.id };
}
