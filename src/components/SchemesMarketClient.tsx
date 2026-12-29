"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  Landmark,
  MapPin,
  ShieldCheck,
  Utensils,
  X,
  AlertTriangle,
} from "lucide-react";
import { cn, type SchemeDTO } from "@/lib/constants";

const SCHEME_STYLE: Record<
  string,
  { bg: string; iconBg: string; Icon: React.ElementType }
> = {
  "pm-svanidhi": { bg: "#FEF3C7", iconBg: "#FFB800", Icon: Landmark },
  "fssai-hygiene": { bg: "#D1FAE5", iconBg: "#10B981", Icon: Utensils },
  "pm-suraksha-bima": { bg: "#DBEAFE", iconBg: "#3B82F6", Icon: ShieldCheck },
  "municipal-zone-allotment": { bg: "#FFE8D6", iconBg: "#E85D04", Icon: MapPin },
};

export function SchemesMarketClient({
  initialSchemes,
}: {
  initialSchemes: SchemeDTO[];
}) {
  const [schemes] = useState<SchemeDTO[]>(initialSchemes);
  const [active, setActive] = useState<SchemeDTO | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [showResult, setShowResult] = useState(false);

  const open = (s: SchemeDTO) => {
    setActive(s);
    setAnswers({});
    setShowResult(false);
  };

  const close = () => {
    setActive(null);
    setAnswers({});
    setShowResult(false);
  };

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  const allAnswered = active
    ? active.questions.every((q) => typeof answers[q.id] === "boolean")
    : false;
  const failed = active
    ? active.questions.filter((q) => answers[q.id] !== q.requiredAnswer)
    : [];

  return (
    <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-3.5 py-0.5 font-mono text-xs font-bold uppercase text-[#1F1A17] shadow-[2px_2px_0_#1F1A17] mb-2">
            Loans &amp; Welfare Support
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] tracking-tight">
            Government Schemes
          </h1>
          <p className="text-base font-medium text-[#1F1A17]/75 mt-1 max-w-2xl">
            Check your eligibility in 3 quick yes/no questions and see the exact
            documents checklist you need.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schemes.map((s) => {
            const st = SCHEME_STYLE[s.slug] ?? {
              bg: "#FFFFFF",
              iconBg: "#FFB800",
              Icon: ShieldCheck,
            };
            const Icon = st.Icon;
            return (
              <article
                key={s.id}
                className="sticker rounded-3xl bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div
                    className="p-5 border-b-2 border-[#1F1A17] flex items-center justify-between gap-3"
                    style={{ backgroundColor: st.bg }}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#1F1A17] text-white shadow-[2px_2px_0_#1F1A17]"
                        style={{
                          backgroundColor: st.iconBg,
                          color: st.iconBg === "#FFB800" ? "#1F1A17" : "#FFFFFF",
                        }}
                      >
                        <Icon className="h-6 w-6" />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] font-bold uppercase text-[#1F1A17]/70">
                          {s.category}
                        </p>
                        <h2 className="font-display text-xl font-extrabold text-[#1F1A17]">
                          {s.title}
                        </h2>
                      </div>
                    </div>
                    <span className="rounded-full border-2 border-[#1F1A17] bg-white px-3 py-1 font-mono text-xs font-bold shrink-0">
                      {s.maxBenefit}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-sm font-extrabold text-[#E85D04]">
                      {s.benefitHeadline}
                    </p>
                    <p className="text-sm font-medium text-[#1F1A17]/80 leading-relaxed">
                      {s.description}
                    </p>

                    <div className="rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] p-4">
                      <p className="font-mono text-[11px] font-bold uppercase text-[#1F1A17]/65 mb-2">
                        Documents Needed ({s.documents.length})
                      </p>
                      <ul className="space-y-1.5">
                        {s.documents.map((doc) => (
                          <li
                            key={doc}
                            className="flex items-start gap-2 text-xs font-semibold text-[#1F1A17]"
                          >
                            <FileCheck2 className="h-4 w-4 shrink-0 text-[#10B981] mt-0.5" />
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => open(s)}
                    className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#FFB800] px-5 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    Check Eligibility
                  </button>
                  {s.officialUrl && (
                    <a
                      href={s.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-[#1F1A17]"
                    >
                      Official Site
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3-Question Eligibility Popup */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl rounded-[28px] border-[3px] border-[#1F1A17] bg-[#FFF9EE] p-6 sm:p-7 shadow-[8px_8px_0_#1F1A17] max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={close}
                aria-label="Close popup"
                className="sticker-btn absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-xs font-bold uppercase text-[#E85D04] pr-10">
                Quick Eligibility Check
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#1F1A17] mt-1 pr-10">
                {active.title}
              </h2>

              {!showResult ? (
                <div className="mt-5 space-y-4">
                  {active.questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-2xl border-2 border-[#1F1A17] bg-white p-4 space-y-3"
                    >
                      <p className="text-sm font-bold text-[#1F1A17]">
                        <span className="font-mono text-[#E85D04] mr-1.5">
                          Q{idx + 1}.
                        </span>
                        {q.text}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          { label: "Yes", value: true },
                          { label: "No", value: false },
                        ].map((opt) => {
                          const selected = answers[q.id] === opt.value;
                          return (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: opt.value,
                                }))
                              }
                              className={cn(
                                "rounded-xl border-2 border-[#1F1A17] py-2 text-sm font-extrabold cursor-pointer transition-all",
                                selected
                                  ? opt.value
                                    ? "bg-[#10B981] text-white shadow-[2px_2px_0_#1F1A17]"
                                    : "bg-[#1F1A17] text-[#FFB800] shadow-[2px_2px_0_#1F1A17]"
                                  : "bg-[#FFF9EE] text-[#1F1A17]"
                              )}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={close}
                      className="sticker-btn rounded-2xl bg-white px-4 py-2.5 text-sm font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!allAnswered}
                      onClick={() => setShowResult(true)}
                      className="sticker-btn rounded-2xl bg-[#E85D04] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-40 cursor-pointer"
                    >
                      Check My Result
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div
                    className={cn(
                      "rounded-2xl border-2 border-[#1F1A17] p-5",
                      failed.length === 0 ? "bg-[#D1FAE5]" : "bg-[#FEF3C7]"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {failed.length === 0 ? (
                        <CheckCircle2 className="h-6 w-6 shrink-0 text-[#059669]" />
                      ) : (
                        <AlertTriangle className="h-6 w-6 shrink-0 text-[#D97706]" />
                      )}
                      <div>
                        <h3 className="font-display text-xl font-extrabold text-[#1F1A17]">
                          {failed.length === 0
                            ? "Great news! You look eligible."
                            : "A few requirements need attention."}
                        </h3>
                        <p className="text-sm font-medium text-[#1F1A17]/80 mt-1">
                          {failed.length === 0
                            ? `You meet all screening criteria for ${active.benefitHeadline}.`
                            : "Review these items before applying:"}
                        </p>
                        {failed.length > 0 && (
                          <ul className="mt-2 list-disc pl-4 text-xs font-semibold space-y-1">
                            {failed.map((f) => (
                              <li key={f.id}>{f.explanation}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border-2 border-[#1F1A17] bg-white p-4">
                    <p className="font-mono text-xs font-bold uppercase text-[#1F1A17]/65 mb-2.5">
                      Checklist of Required Documents
                    </p>
                    <ul className="space-y-2">
                      {active.documents.map((doc) => (
                        <li key={doc} className="flex items-start gap-2 text-sm font-semibold">
                          <FileCheck2 className="h-4 w-4 shrink-0 text-[#10B981] mt-0.5" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowResult(false)}
                      className="text-sm font-bold text-[#1F1A17] underline cursor-pointer"
                    >
                      Re-answer
                    </button>
                    <Link
                      href="/register"
                      onClick={close}
                      className="sticker-btn rounded-2xl bg-[#FFB800] px-5 py-2.5 text-sm font-extrabold text-[#1F1A17]"
                    >
                      Get Vendor ID First
                    </Link>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
