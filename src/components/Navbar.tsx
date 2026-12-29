"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/constants";
import { type Locale, useLanguage } from "@/lib/i18n";
import { ThelaLogoIcon } from "./ThelaIllustrations";

const LOCALES: Array<{ code: Locale; label: string }> = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिं" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/directory", label: t.nav.findVendors },
    { href: "/schemes", label: t.nav.schemes },
    { href: "/grievances", label: t.nav.grievances },
    { href: "/admin", label: t.nav.admin },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b-2 border-[#1F1A17] bg-[#FFF9EE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Cute SVG Thela Icon + VendorSaathi Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#1F1A17] bg-[#FFB800] shadow-[2px_2px_0_#1F1A17] transition-transform group-hover:-rotate-3">
            <ThelaLogoIcon className="h-7 w-7" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#1F1A17]">
              Vendor<span className="text-[#E85D04]">Saathi</span>
            </span>
            <p className="hidden sm:block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1F1A17]/60">
              Bengaluru Registry
            </p>
          </div>
        </Link>

        {/* Center: Prominent 1-Click Nav Pills */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1.5"
        >
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-bold transition-all whitespace-nowrap border-2",
                  active
                    ? "border-[#1F1A17] bg-[#FFB800] text-[#1F1A17] shadow-[2px_2px_0_#1F1A17]"
                    : "border-transparent text-[#1F1A17]/80 hover:border-[#1F1A17] hover:bg-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: EN | हिं | ಕನ್ನಡ + Primary + Register Cart button */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Language toggle"
            className="hidden sm:flex items-center rounded-full border-2 border-[#1F1A17] bg-white p-0.5 text-xs font-bold shadow-[2px_2px_0_#1F1A17]"
          >
            {LOCALES.map((loc) => (
              <button
                key={loc.code}
                type="button"
                onClick={() => setLocale(loc.code)}
                className={cn(
                  "rounded-full px-2.5 py-1 transition-colors cursor-pointer",
                  locale === loc.code
                    ? "bg-[#1F1A17] text-[#FFB800]"
                    : "text-[#1F1A17]/70 hover:text-[#1F1A17]"
                )}
              >
                {loc.label}
              </button>
            ))}
          </div>

          <Link
            href="/register"
            className="sticker-btn hidden sm:inline-flex items-center justify-center rounded-full bg-[#E85D04] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#d95302] whitespace-nowrap"
          >
            {t.nav.registerCart}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Open menu"
            className="lg:hidden sticker-btn flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#1F1A17] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl border-2 border-[#1F1A17] px-3 py-2.5 text-center text-sm font-bold shadow-[2px_2px_0_#1F1A17]",
                    active ? "bg-[#FFB800]" : "bg-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl border-2 border-[#1F1A17] bg-[#E85D04] text-white px-3 py-2.5 text-center text-sm font-extrabold shadow-[2px_2px_0_#1F1A17]"
            >
              {t.nav.registerCart}
            </Link>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2 border-t-2 border-dashed border-[#1F1A17]/20">
            {LOCALES.map((loc) => (
              <button
                key={loc.code}
                type="button"
                onClick={() => setLocale(loc.code)}
                className={cn(
                  "rounded-full border-2 border-[#1F1A17] px-3.5 py-1 text-xs font-bold cursor-pointer",
                  locale === loc.code ? "bg-[#1F1A17] text-[#FFB800]" : "bg-white"
                )}
              >
                {loc.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
