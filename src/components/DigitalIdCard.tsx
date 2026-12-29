"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { MapPin, Clock3, Phone, ShieldCheck } from "lucide-react";
import { formatDateShort, maskPhone, type VendorDTO } from "@/lib/constants";
import { getCartStyle } from "@/lib/marketTheme";
import { MiniCartAvatar, ThelaLogoIcon } from "./ThelaIllustrations";
import { VendorStatusPill } from "./StatusPill";

export function DigitalIdCard({ vendor }: { vendor: VendorDTO }) {
  const s = getCartStyle(vendor.category);
  const [qrUrl, setQrUrl] = useState("");

  useEffect(() => {
    let active = true;
    const payload = JSON.stringify({
      registry: "VendorSaathi-BLR",
      id: vendor.vendorCode,
      vendor: vendor.fullName,
      stall: vendor.stallName,
      zone: vendor.zone,
      status: vendor.status,
    });
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 1,
      color: { dark: "#1F1A17", light: "#FFFFFF" },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [vendor.vendorCode, vendor.fullName, vendor.stallName, vendor.zone, vendor.status]);

  return (
    <div className="print-card rounded-3xl border-[3px] border-[#1F1A17] bg-white overflow-hidden shadow-[6px_6px_0_#1F1A17] max-w-[520px] w-full mx-auto">
      {/* Colorful Awning Top Banner */}
      <div
        className="px-5 py-4 border-b-[3px] border-[#1F1A17] flex items-center justify-between gap-3"
        style={{ backgroundColor: s.body }}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1F1A17] bg-[#FFF9EE]">
            <ThelaLogoIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="font-display text-base font-extrabold leading-tight text-[#1F1A17]">
              VendorSaathi Digital ID
            </p>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1F1A17]/80">
              BBMP • Certificate of Vending
            </p>
          </div>
        </div>
        <VendorStatusPill status={vendor.status} />
      </div>

      {/* Main Card Body */}
      <div className="p-5 sm:p-6 bg-[#FFF9EE] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <MiniCartAvatar category={vendor.category} className="h-16 w-16" />
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-[#E85D04]">
                {vendor.vendorCode}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1F1A17] leading-tight truncate">
                {vendor.stallName}
              </h3>
              <p className="text-sm font-semibold text-[#1F1A17]/80 truncate">
                {vendor.fullName}
              </p>
            </div>
          </div>
        </div>

        {/* Details + QR Code side by side */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-7 space-y-2.5 text-xs">
            <div className="flex items-start gap-2 text-[#1F1A17]">
              <MapPin className="h-4 w-4 shrink-0 text-[#E85D04] mt-0.5" />
              <span className="font-semibold">
                {vendor.zone}
                {vendor.landmark ? ` — ${vendor.landmark}` : ""}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[#1F1A17]">
              <Clock3 className="h-4 w-4 shrink-0 text-[#10B981]" />
              <span className="font-medium">{vendor.operatingHours}</span>
            </div>
            <div className="flex items-center gap-2 text-[#1F1A17]">
              <Phone className="h-4 w-4 shrink-0 text-[#3B82F6]" />
              <span className="font-mono font-semibold">{maskPhone(vendor.phone)}</span>
            </div>
            <div className="flex items-center gap-2 text-[#1F1A17]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#1F1A17]" />
              <span className="font-mono font-semibold">
                Aadhaar: XXXX-{vendor.aadhaarLast4}
              </span>
            </div>
            <div className="pt-1 flex flex-wrap gap-1.5">
              <span className="rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-2 py-0.5 font-mono text-[10px] font-bold">
                {vendor.category}
              </span>
              <span className="rounded-full border-2 border-[#1F1A17] bg-[#D1FAE5] px-2 py-0.5 font-mono text-[10px] font-bold">
                SVANidhi Ready
              </span>
            </div>
          </div>

          <div className="sm:col-span-5 flex flex-col items-center">
            <div className="rounded-2xl border-2 border-[#1F1A17] bg-white p-2 shadow-[3px_3px_0_#1F1A17]">
              {qrUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrUrl}
                  alt={`QR Code for ${vendor.vendorCode}`}
                  className="h-28 w-28 block"
                />
              ) : (
                <div className="h-28 w-28 animate-pulse rounded bg-[#F6EEDB]" />
              )}
            </div>
            <p className="mt-1.5 font-mono text-[10px] font-bold text-[#1F1A17]/65 uppercase">
              Scan to Verify
            </p>
          </div>
        </div>

        {/* Footer Strip */}
        <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-[#1F1A17]/25 font-mono text-[10px] font-semibold text-[#1F1A17]/70">
          <span>Issued {formatDateShort(vendor.issuedAt)}</span>
          <span>BBMP Helpline: 1533</span>
        </div>
      </div>
    </div>
  );
}
