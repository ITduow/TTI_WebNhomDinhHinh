import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-sans/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/ibm-plex-mono/700.css";
import "./globals.css";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CuttingListDrawer } from "@/components/cutting-list/CuttingListDrawer";
import { FloatingContactDock } from "@/components/layout/FloatingContactDock";
import { Toaster } from "@/components/ui/Toaster";
import { COMPANY_INFO } from "@/lib/constants";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://nhomdinhhinh.ttivietnam.vn";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Nhôm Định Hình Công Nghiệp & Phụ Kiện Lắp Ráp | ${COMPANY_INFO.shortName}`,
    template: `%s | Nhôm Định Hình ${COMPANY_INFO.shortName}`,
  },
  description:
    "CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM chuyên cung cấp Nhôm Định Hình Công Nghiệp 6063-T5 (Hệ 15, 20, 30, 40, 45, 50, 60, 80) và Phụ kiện lắp ráp đồng bộ. Hỗ trợ cắt theo quy cách, khoan taro và báo giá B2B nhanh tại Biên Hòa, Đồng Nai.",
  keywords: [
    "nhôm định hình công nghiệp",
    "nhôm định hình 30x30B",
    "nhôm định hình 40x40",
    "nhôm định hình 45x45",
    "nhôm định hình 80x80",
    "phụ kiện nhôm định hình",
    "con trượt bi",
    "ke góc nhôm",
    "TTI Việt Nam",
    "nhôm định hình Đồng Nai",
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: `Nhôm Định Hình Công Nghiệp - ${COMPANY_INFO.name}`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen flex-col bg-white text-[#111827] antialiased selection:bg-[#004C97] selection:text-white">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <CuttingListDrawer />
        <FloatingContactDock />
        <Toaster />
      </body>
    </html>
  );
}
