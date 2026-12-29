"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Landmark,
  MapPin,
  MessageSquareWarning,
  QrCode,
  Store,
} from "lucide-react";
import {
  BENGALURU_ZONES,
  ZONE_METADATA,
  cn,
  type GrievanceDTO,
  type StatsDTO,
  type VendorDTO,
} from "@/lib/constants";
import { useLanguage } from "@/lib/i18n";
import {
  hasLocalOverrides,
  mergeGrievancesWithLocal,
  mergeVendorsWithLocal,
  recomputeStatsClient,
} from "@/lib/localCache";
import { HERO_CART_TABS, getCartStyle } from "@/lib/marketTheme";
import { InteractiveThelaHero, MiniCartAvatar } from "./ThelaIllustrations";

interface HomeMarketClientProps {
  stats: StatsDTO;
}

export function HomeMarketClient({ stats: initialStats }: HomeMarketClientProps) {
  const { t } = useLanguage();
  const [heroCategory, setHeroCategory] = useState<string>("Street Food");
  const [stats, setStats] = useState<StatsDTO>(initialStats);

  useEffect(() => {
    if (!hasLocalOverrides()) return;
    Promise.all([
      fetch("/api/vendors", { cache: "no-store" }),
      fetch("/api/grievances", { cache: "no-store" }),
    ])
      .then(async ([vRes, gRes]) => {
        if (!vRes.ok || !gRes.ok) return;
        const vd = await vRes.json();
        const gd = await gRes.json();
        const mergedV = mergeVendorsWithLocal((vd.vendors ?? []) as VendorDTO[]);
        const mergedG = mergeGrievancesWithLocal(
          (gd.grievances ?? []) as GrievanceDTO[]
        );
        setStats(
          recomputeStatsClient(mergedV, initialStats.activeSchemes, mergedG)
        );
      })
      .catch(() => {});
  }, [initialStats.activeSchemes]);

  const quickActions = [
    {
      href: "/register",
      title: "Register Your Thela",
      sub: "Instant Digital ID with QR",
      bg: "#FFB800",
      text: "#1F1A17",
      icon: Store,
    },
    {
      href: "/schemes",
      title: "Check Loan Eligibility",
      sub: "PM SVANidhi (₹10k / ₹20k / ₹50k)",
      bg: "#10B981",
      text: "#FFFFFF",
      icon: Landmark,
    },
    {
      href: "/grievances",
      title: "Report an Issue",
      sub: "Trackable Grievance Ticket",
      bg: "#E85D04",
      text: "#FFFFFF",
      icon: MessageSquareWarning,
    },
    {
      href: "/directory",
      title: "Browse Verified Stalls",
      sub: "Filter by Bengaluru Zone",
      bg: "#3B82F6",
      text: "#FFFFFF",
      icon: MapPin,
    },
  ];

  const impactCards = [
    {
      label: t.stats.totalVendors,
      value: stats.totalVendors,
      bg: "#FFFFFF",
      badge: "#FFB800",
    },
    {
      label: t.stats.verifiedIds,
      value: stats.verifiedVendors,
      bg: "#D1FAE5",
      badge: "#10B981",
    },
    {
      label: t.stats.activeSchemes,
      value: stats.activeSchemes,
      bg: "#FEF3C7",
      badge: "#E85D04",
    },
    {
      label: t.stats.resolvedGrievances,
      value: stats.resolvedGrievances,
      bg: "#DBEAFE",
      badge: "#3B82F6",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Register Your Cart",
      desc: "Fill in your name, masked Aadhaar last 4 digits, stall name, category, and Bengaluru locality in under 2 minutes.",
      bg: "#FFE8D6",
      accent: "#E85D04",
      icon: Store,
    },
    {
      num: "02",
      title: "Get QR Digital ID",
      desc: "Receive your printable VendorSaathi ID Card with a scannable QR code backed by the local registry database.",
      bg: "#FEF3C7",
      accent: "#FFB800",
      icon: QrCode,
    },
    {
      num: "03",
      title: "Access Loans & Support",
      desc: "Check PM SVANidhi micro-loan eligibility, FSSAI registration, and file trackable grievance tickets anytime.",
      bg: "#D1FAE5",
      accent: "#10B981",
      icon: BadgeCheck,
    },
  ];

  return (
    <div className="bg-[#FFF9EE] bg-paper-dots">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy & Big Friendly Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-3.5 py-1.5 text-xs font-extrabold text-[#1F1A17] shadow-[2px_2px_0_#1F1A17]">
              <span className="h-2 w-2 rounded-full bg-[#1F1A17]" />
              {t.hero.badge}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-[-0.03em] leading-[1.03] text-[#1F1A17]">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-[#1F1A17]/80 max-w-xl leading-relaxed font-medium">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/register"
                className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#E85D04] px-6 py-3.5 text-base font-extrabold text-white"
              >
                {t.hero.primaryCta}
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/directory"
                className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-base font-extrabold text-[#1F1A17]"
              >
                {t.hero.secondaryCta}
              </Link>
            </div>
          </motion.div>

          {/* Right Interactive 3D Cartoonish Street Cart (Thela) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <InteractiveThelaHero
              category={heroCategory}
              vendorCount={stats.categoryCounts[heroCategory] ?? 0}
            />
          </motion.div>
        </div>

        {/* Interactive Category Cart Tabs (live counts + links) */}
        <div className="mt-10 flex flex-col items-center gap-3">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#1F1A17]/65">
            {t.hero.quickHint}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {HERO_CART_TABS.map((cat) => {
              const active = heroCategory === cat;
              const style = getCartStyle(cat);
              const count = stats.categoryCounts[cat] ?? 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setHeroCategory(cat)}
                  className={cn(
                    "sticker-btn inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-sm font-extrabold cursor-pointer",
                    active ? "text-[#1F1A17]" : "bg-white text-[#1F1A17]"
                  )}
                  style={
                    active ? { backgroundColor: style.chipBg } : undefined
                  }
                >
                  <MiniCartAvatar category={cat} className="h-8 w-8 rounded-lg shadow-none" />
                  <span>{cat}</span>
                  <span className="rounded-full border border-[#1F1A17]/40 bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-bold">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Card Quick Action Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.href}
                href={act.href}
                className="sticker-btn group rounded-2xl p-5 flex items-start justify-between gap-3"
                style={{ backgroundColor: act.bg, color: act.text }}
              >
                <div>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1F1A17] bg-[#FFF9EE] text-[#1F1A17] mb-3 shadow-[2px_2px_0_#1F1A17]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-extrabold leading-tight">
                    {act.title}
                  </h2>
                  <p className="text-xs font-semibold opacity-90 mt-1">
                    {act.sub}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 mt-1 transition-transform group-hover:translate-x-1" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* LIVE IMPACT COUNTERS */}
      <section className="border-y-2 border-[#1F1A17] bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {impactCards.map((item) => (
              <div
                key={item.label}
                className="sticker rounded-2xl p-5 flex flex-col justify-between"
                style={{ backgroundColor: item.bg }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-[#1F1A17]/80">
                    {item.label}
                  </span>
                  <span
                    className="h-3 w-3 rounded-full border-2 border-[#1F1A17] shrink-0"
                    style={{ backgroundColor: item.badge }}
                  />
                </div>
                <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] mt-3 tabular-nums">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW VENDORSAATHI WORKS (3-Step Illustrated Horizontal Flow) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-3.5 py-1 font-mono text-xs font-bold uppercase text-[#1F1A17] shadow-[2px_2px_0_#1F1A17] mb-3">
            {t.howItWorks.eyebrow}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1F1A17]">
            {t.howItWorks.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div
                key={s.num}
                className="sticker rounded-3xl bg-white p-6 flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#1F1A17] shadow-[2px_2px_0_#1F1A17]"
                      style={{ backgroundColor: s.bg }}
                    >
                      <Icon className="h-6 w-6 text-[#1F1A17]" />
                    </span>
                    <span
                      className="font-mono text-sm font-bold rounded-full border-2 border-[#1F1A17] px-3 py-0.5 text-[#1F1A17]"
                      style={{ backgroundColor: s.accent === "#1F1A17" ? "#FFB800" : s.bg }}
                    >
                      Step {s.num}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                    {s.title}
                  </h3>
                  <p className="text-sm font-medium text-[#1F1A17]/75 leading-relaxed mt-2">
                    {s.desc}
                  </p>
                </div>

                {idx < 2 && (
                  <span
                    aria-hidden="true"
                    className="hidden md:flex absolute -right-5 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full border-2 border-[#1F1A17] bg-[#FFB800] text-[#1F1A17] shadow-[2px_2px_0_#1F1A17]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* BENGALURU MARKET ZONES */}
      <section className="border-t-2 border-[#1F1A17] bg-[#F6EEDB] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#E85D04] mb-1">
                Explore Local Markets
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#1F1A17]">
                Active Bengaluru Zones
              </h2>
            </div>
            <Link
              href="/directory"
              className="sticker-btn inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#1F1A17] self-start sm:self-auto"
            >
              View All Stalls <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {BENGALURU_ZONES.map((zone) => {
              const meta = ZONE_METADATA[zone];
              const count = stats.zoneCounts[zone] ?? 0;
              return (
                <Link
                  key={zone}
                  href={`/directory?zone=${encodeURIComponent(zone)}`}
                  className="sticker-btn rounded-2xl bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#1F1A17] bg-[#FFB800]">
                        <MapPin className="h-4 w-4 text-[#1F1A17]" />
                      </span>
                      <span className="font-mono text-lg font-extrabold text-[#1F1A17]">
                        {count}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-extrabold text-[#1F1A17]">
                      {zone}
                    </h3>
                    <p className="text-xs font-medium text-[#1F1A17]/65 mt-0.5">
                      {meta?.landmark}
                    </p>
                  </div>
                  <p className="mt-4 pt-2 border-t-2 border-dashed border-[#1F1A17]/15 font-mono text-[10px] font-bold uppercase text-[#10B981]">
                    Browse Stalls →
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
