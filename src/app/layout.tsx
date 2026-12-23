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
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { COMPANY_INFO } from "@/lib/constants";
import { DEFAULT_OG_IMAGE, getSiteUrl } from "@/lib/seo";

const siteUrl = getSiteUrl();
const googleVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `Nhôm Định Hình Công Nghiệp 6063-T5 & Phụ Kiện Lắp Ráp | ${COMPANY_INFO.shortName}`,
    template: `%s | Nhôm Định Hình ${COMPANY_INFO.shortName}`,
  },
  description:
    "CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM chuyên cung cấp 87 mã Nhôm Định Hình Công Nghiệp 6063-T5 (Hệ 15–80, Ống D28, Góc V, Máng điện) và Phụ kiện lắp ráp đồng bộ. Cắt lẻ ±0.5mm, báo giá VAT nhanh tại Biên Hòa, Đồng Nai.",
  keywords: [
    "nhôm định hình công nghiệp",
    "nhôm định hình 6063-T5",
    "nhôm định hình 30x30B",
    "nhôm định hình 40x40B",
    "nhôm định hình 40x80H",
    "nhôm định hình 45x45",
    "nhôm định hình 80x80H",
    "phụ kiện nhôm định hình",
    "con trượt bi",
    "ke góc nhôm",
    "TTI Việt Nam",
    "nhôm định hình Biên Hòa",
    "nhôm định hình Đồng Nai",
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: siteUrl,
    siteName: `Nhôm Định Hình Công Nghiệp - ${COMPANY_INFO.name}`,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "TTI Industrial — Nhôm Định Hình Công Nghiệp 6063-T5 & Xưởng Cắt Biên Hòa",
      },
    ],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE],
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification,
        },
      }
    : {}),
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
        <GoogleAnalytics
          measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}
        />
      </body>
    </html>
  );
}
