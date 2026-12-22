import React from "react";
import { MapPin, Navigation, Clock, ExternalLink } from "lucide-react";
import { COMPANY_INFO } from "@/lib/constants";

export function GoogleMapsEmbed({
  heightClass = "h-[280px] sm:h-[360px] lg:h-[400px]",
}: {
  heightClass?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#002F6C] px-4 py-3 text-white sm:px-5 sm:py-3.5">
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
          <div>
            <div className="text-sm font-extrabold">
              Bản Đồ Kho Xưởng &amp; Trụ Sở {COMPANY_INFO.shortName}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-sky-200">
              Plus Code: {COMPANY_INFO.plusCode} • GPS: {COMPANY_INFO.geo.lat},{" "}
              {COMPANY_INFO.geo.lng}
            </div>
          </div>
        </div>

        <a
          href={COMPANY_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0A6ED1] to-[#0EA5E9] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-all hover:from-[#0369A1] hover:to-[#0A6ED1] sm:w-auto"
        >
          <Navigation className="h-3.5 w-3.5" />
          Mở Chỉ Đường Google Maps
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className={`w-full bg-slate-100 ${heightClass}`}>
        <iframe
          title="Bản đồ CÔNG TY TNHH CÔNG NGHIỆP TTI VIỆT NAM"
          src={COMPANY_INFO.googleMapsEmbedUrl}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 text-[#004C97]" />
          <span className="font-medium text-slate-800">
            {COMPANY_INFO.address}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          <Clock className="h-3.5 w-3.5 text-[#0A6ED1]" />
          <span>{COMPANY_INFO.workingHours}</span>
        </div>
      </div>
    </div>
  );
}
