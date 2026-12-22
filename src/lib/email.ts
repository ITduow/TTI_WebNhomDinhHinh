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
      <div style="background:#0F4C81;color:#FFFFFF;padding:20px 24px;">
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
            <td style="padding:4px 0;font-weight:700;color:#EA580C;">${escapeHtml(payload.phone)}</td>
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
                  <td colspan="3" style="padding:4px 0;"><a href="${escapeHtml(payload.attachmentUrl)}" style="color:#0F4C81;">Tải bản vẽ / danh sách đính kèm</a></td>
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
            <tr style="background:#F8FAFC;font-weight:700;border-top:2px solid #0F4C81;">
              <td colspan="4" style="padding:12px 8px;text-align:right;">TỔNG CỘNG ƯỚC TÍNH:</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;color:#0F4C81;">${formatNumber(payload.totalMeters, 2)} m</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;">—</td>
              <td style="padding:12px 8px;text-align:right;font-family:monospace;color:#EA580C;">${formatNumber(payload.estimatedWeightKg, 2)} kg</td>
              <td style="padding:12px 8px;font-size:11px;font-weight:400;color:#64748B;">*Chưa tính hao hụt mạch cắt 3-5mm</td>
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
