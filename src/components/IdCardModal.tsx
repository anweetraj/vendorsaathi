"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Printer, X } from "lucide-react";
import { type VendorDTO } from "@/lib/constants";
import { DigitalIdCard } from "./DigitalIdCard";

export function IdCardModal({
  vendor,
  onClose,
}: {
  vendor: VendorDTO | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!vendor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vendor, onClose]);

  return (
    <AnimatePresence>
      {vendor && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-[28px] border-[3px] border-[#1F1A17] bg-[#FFF9EE] p-5 sm:p-7 shadow-[8px_8px_0_#1F1A17]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ID Card"
              className="no-print sticker-btn absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1F1A17] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 pr-10">
              <p className="font-mono text-xs font-bold uppercase text-[#E85D04]">
                Digital Vending Pass
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                {vendor.stallName}
              </h2>
            </div>

            <DigitalIdCard vendor={vendor} />

            <div className="no-print mt-5 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="sticker-btn rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#1F1A17] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="sticker-btn inline-flex items-center gap-2 rounded-full bg-[#FFB800] px-5 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                Print / Save ID
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
