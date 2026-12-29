import React from "react";
import Link from "next/link";
import { ThelaLogoIcon } from "./ThelaIllustrations";

export function Footer() {
  return (
    <footer className="no-print border-t-2 border-[#1F1A17] bg-[#1F1A17] text-[#FFF9EE]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#FFF9EE] bg-[#FFB800]">
                <ThelaLogoIcon className="h-7 w-7" />
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tight">
                Vendor<span className="text-[#FFB800]">Saathi</span>
              </span>
            </div>
            <p className="text-sm text-[#FFF9EE]/75 max-w-sm leading-relaxed">
              A warm, accessible digital registry giving every Bengaluru street
              vendor a verifiable QR ID, loan screening, and trackable support.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#FFB800] mb-3">
              Quick Access
            </h4>
            <ul className="space-y-2 text-sm font-semibold">
              <li>
                <Link href="/register" className="hover:text-[#FFB800] transition-colors">
                  Register Your Cart
                </Link>
              </li>
              <li>
                <Link href="/directory" className="hover:text-[#FFB800] transition-colors">
                  Find Verified Vendors
                </Link>
              </li>
              <li>
                <Link href="/schemes" className="hover:text-[#FFB800] transition-colors">
                  PM SVANidhi &amp; Schemes
                </Link>
              </li>
              <li>
                <Link href="/grievances" className="hover:text-[#FFB800] transition-colors">
                  Grievance Tracker
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-[#10B981] mb-3">
              Helpdesk
            </h4>
            <ul className="space-y-2 text-sm text-[#FFF9EE]/80">
              <li>BBMP Control Room: <strong>1533</strong></li>
              <li>PM SVANidhi Desk: <strong>1800-11-1979</strong></li>
              <li className="pt-1 font-mono text-xs text-[#FFF9EE]/50">
                EN · हिंदी · ಕನ್ನಡ • Local SQLite Demo Registry
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#FFF9EE]/15 flex flex-col sm:flex-row justify-between gap-2 text-xs text-[#FFF9EE]/55 font-mono">
          <span>© 2026 VendorSaathi Bengaluru</span>
          <span>Street Vendors (Protection of Livelihood) Act, 2014</span>
        </div>
      </div>
    </footer>
  );
}
