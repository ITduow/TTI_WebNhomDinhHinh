import type { MetadataRoute } from "next";
import { COMPANY_INFO } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${COMPANY_INFO.name} — Nhôm Định Hình Công Nghiệp`,
    short_name: COMPANY_INFO.shortName,
    description:
      "87 mã Nhôm Định Hình Công Nghiệp 6063-T5 & Phụ kiện lắp ráp đồng bộ. Cắt lẻ ±0.5mm tại Biên Hòa, Đồng Nai.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#004C97",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
