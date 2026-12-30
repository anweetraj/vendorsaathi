"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, MapPin, Clock3, IdCard, Plus, X, AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  BENGALURU_ZONES,
  VENDOR_CATEGORIES,
  cn,
  type VendorDTO,
} from "@/lib/constants";
import { getCartStyle } from "@/lib/marketTheme";
import {
  filterVendorsClient,
  mergeVendorsWithLocal,
} from "@/lib/localCache";
import { MiniCartAvatar } from "./ThelaIllustrations";
import { VendorStatusPill } from "./StatusPill";
import { IdCardModal } from "./IdCardModal";

interface DirectoryMarketClientProps {
  initialVendors: VendorDTO[];
  initialZone?: string;
  initialCategory?: string;
  initialSearch?: string;
}

export function DirectoryMarketClient({
  initialVendors,
  initialZone = "ALL",
  initialCategory = "ALL",
  initialSearch = "",
}: DirectoryMarketClientProps) {
  const [vendors, setVendors] = useState<VendorDTO[]>(initialVendors);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [zone, setZone] = useState(initialZone);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<VendorDTO | null>(null);

  const load = useCallback(
    async (q: string, cat: string, z: string, verified: boolean) => {
      setLoading(true);
      try {
        const res = await fetch("/api/vendors", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const merged = mergeVendorsWithLocal(data.vendors ?? []);
        setVendors(
          filterVendorsClient(merged, {
            search: q,
            category: cat,
            zone: z,
            onlyVerified: verified,
          })
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      load(search, category, zone, onlyVerified);
    }, 180);
    return () => clearTimeout(timer);
  }, [search, category, zone, onlyVerified, load]);

  const reset = () => {
    setSearch("");
    setCategory("ALL");
    setZone("ALL");
    setOnlyVerified(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#10B981] px-3 py-0.5 font-mono text-xs font-bold uppercase text-white shadow-[2px_2px_0_#1F1A17] mb-2">
              Verified Directory
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] tracking-tight">
              Find Street Vendors
            </h1>
            <p className="text-base font-medium text-[#1F1A17]/75 mt-1">
              Browse registered Bengaluru carts by locality, stall category, or ID code.
            </p>
          </div>
          <Link
            href="/register"
            className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#E85D04] px-5 py-3 text-sm font-extrabold text-white self-start md:self-auto"
          >
            <Plus className="h-4 w-4" />
            Register Your Cart
          </Link>
        </div>

        {/* Search & Filter Box */}
        <div className="sticker rounded-3xl bg-white p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#1F1A17]/50" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search stall name, owner, zone, or ID (VND-BLR-2026-001)..."
                className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] pl-11 pr-10 py-3 text-sm font-semibold text-[#1F1A17] placeholder:text-[#1F1A17]/45 outline-none focus:bg-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1F1A17]/60 hover:text-[#1F1A17] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOnlyVerified((v) => !v)}
              className={cn(
                "sticker-btn rounded-2xl px-5 py-3 text-sm font-extrabold cursor-pointer whitespace-nowrap",
                onlyVerified
                  ? "bg-[#10B981] text-white"
                  : "bg-[#FFF9EE] text-[#1F1A17]"
              )}
            >
              {onlyVerified ? "✓ Verified Only" : "Show Verified Only"}
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold uppercase text-[#1F1A17]/55 mr-1">
              Category:
            </span>
            {(["ALL", ...VENDOR_CATEGORIES] as string[]).map((cat) => {
              const active = category === cat;
              const style = cat !== "ALL" ? getCartStyle(cat) : null;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    "rounded-full border-2 border-[#1F1A17] px-3.5 py-1 text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "shadow-[2px_2px_0_#1F1A17]"
                      : "bg-white hover:bg-[#FFF9EE]"
                  )}
                  style={
                    active
                      ? {
                          backgroundColor: style ? style.badgeBg : "#1F1A17",
                          color: style ? style.badgeText : "#FFB800",
                        }
                      : undefined
                  }
                >
                  {cat === "ALL" ? "All Stalls" : cat}
                </button>
              );
            })}
          </div>

          {/* Zone Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t-2 border-dashed border-[#1F1A17]/15">
            <span className="font-mono text-[11px] font-bold uppercase text-[#1F1A17]/55 mr-1">
              Zone:
            </span>
            {(["ALL", ...BENGALURU_ZONES] as string[]).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZone(z)}
                className={cn(
                  "rounded-full border-2 border-[#1F1A17] px-3.5 py-1 text-xs font-bold cursor-pointer transition-all",
                  zone === z
                    ? "bg-[#FFB800] text-[#1F1A17] shadow-[2px_2px_0_#1F1A17]"
                    : "bg-white text-[#1F1A17] hover:bg-[#FFF9EE]"
                )}
              >
                {z === "ALL" ? "All Zones" : z}
              </button>
            ))}
          </div>
        </div>

        {/* Count Bar */}
        <div className="flex items-center justify-between text-xs font-mono font-bold text-[#1F1A17]/70">
          <span>
            {loading
              ? "Updating stalls..."
              : `Showing ${vendors.length} registered vendor${vendors.length === 1 ? "" : "s"}`}
          </span>
          {(search || category !== "ALL" || zone !== "ALL" || onlyVerified) && (
            <button
              type="button"
              onClick={reset}
              className="text-[#E85D04] underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Friendly Vendor Cards */}
        {vendors.length === 0 ? (
          <div className="sticker rounded-3xl bg-white py-16 text-center px-6">
            <p className="font-display text-2xl font-extrabold text-[#1F1A17]">
              No matching street carts found
            </p>
            <p className="text-sm font-medium text-[#1F1A17]/65 mt-1">
              Try another search keyword or clear a filter pill.
            </p>
            <button
              type="button"
              onClick={reset}
              className="sticker-btn mt-5 rounded-full bg-[#FFB800] px-5 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
            >
              Show All Vendors
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {vendors.map((v) => {
              const s = getCartStyle(v.category);
              return (
                <article
                  key={v.id}
                  className="sticker rounded-3xl bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <MiniCartAvatar category={v.category} className="h-14 w-14" />
                      <VendorStatusPill status={v.status} />
                    </div>

                    <p className="font-mono text-[11px] font-bold text-[#E85D04]">
                      {v.vendorCode}
                    </p>
                    <h2 className="font-display text-xl font-extrabold text-[#1F1A17] leading-snug mt-0.5">
                      {v.stallName}
                    </h2>
                    <p className="text-sm font-semibold text-[#1F1A17]/75">
                      {v.fullName}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span
                        className="rounded-full border-2 border-[#1F1A17] px-2.5 py-0.5 text-[11px] font-bold"
                        style={{ backgroundColor: s.chipBg }}
                      >
                        {v.category}
                      </span>
                      {v.phoneVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-bold text-[#065F46]">
                          <CheckCircle2 className="h-3 w-3" />
                          Phone Verified
                        </span>
                      )}
                      {v.fssaiRegistered && (
                        <span className="rounded-full border-2 border-[#1F1A17] bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-bold">
                          FSSAI
                        </span>
                      )}
                    </div>

                    {v.status === "REJECTED" && (
                      <div className="mt-3 rounded-xl border-2 border-[#1F1A17] bg-[#FEE2E2] px-3 py-2 text-[11px] font-bold text-[#991B1B]">
                        <span className="inline-flex items-center gap-1 uppercase text-[10px]">
                          <AlertTriangle className="h-3 w-3" /> Rejected Reason:
                        </span>{" "}
                        {v.rejectionReason || "Please contact BBMP helpline 1533."}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t-2 border-dashed border-[#1F1A17]/15 space-y-1.5 text-xs font-medium text-[#1F1A17]/80">
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-[#E85D04] mt-0.5" />
                        <span>
                          <strong>{v.zone}</strong>
                          {v.landmark ? ` · ${v.landmark}` : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock3 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        <span>{v.operatingHours}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedVendor(v)}
                    className="sticker-btn mt-5 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FFB800] py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
                  >
                    <IdCard className="h-4 w-4" />
                    View ID Card
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <IdCardModal
        vendor={selectedVendor}
        onClose={() => setSelectedVendor(null)}
      />
    </div>
  );
}
