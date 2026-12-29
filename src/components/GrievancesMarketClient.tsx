"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Search, Send } from "lucide-react";
import {
  BENGALURU_ZONES,
  cn,
  formatDateShort,
  type GrievanceDTO,
} from "@/lib/constants";
import { GRIEVANCE_ISSUE_CHIPS } from "@/lib/marketTheme";
import {
  mergeGrievancesWithLocal,
  saveGrievanceLocally,
} from "@/lib/localCache";
import { GrievanceStatusPill } from "./StatusPill";

export function GrievancesMarketClient({
  initialGrievances,
}: {
  initialGrievances: GrievanceDTO[];
}) {
  const [grievances, setGrievances] =
    useState<GrievanceDTO[]>(initialGrievances);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const [vendorName, setVendorName] = useState("");
  const [vendorCode, setVendorCode] = useState("");
  const [zone, setZone] = useState<string>(BENGALURU_ZONES[0]);
  const [category, setCategory] = useState<string>(GRIEVANCE_ISSUE_CHIPS[0].value);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<GrievanceDTO | null>(null);

  const fetchList = useCallback(async (st: string, q: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/grievances", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      let list = mergeGrievancesWithLocal(data.grievances ?? []);
      if (st !== "ALL") {
        list = list.filter((g) => g.status === st);
      }
      const query = q.trim().toLowerCase();
      if (query) {
        list = list.filter(
          (g) =>
            g.ticketCode.toLowerCase().includes(query) ||
            g.vendorName.toLowerCase().includes(query) ||
            (g.vendorCode ?? "").toLowerCase().includes(query) ||
            g.category.toLowerCase().includes(query) ||
            g.zone.toLowerCase().includes(query) ||
            g.description.toLowerCase().includes(query)
        );
      }
      setGrievances(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      fetchList(statusFilter, search);
    }, 180);
    return () => clearTimeout(t);
  }, [statusFilter, search, fetchList]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedTicket(null);

    if (vendorName.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (description.trim().length < 12) {
      setError("Please describe the issue in at least 12 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorName: vendorName.trim(),
          vendorCode: vendorCode.trim(),
          zone,
          category,
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          Array.isArray(data.issues) && data.issues[0]?.message
            ? data.issues[0].message
            : data.error || "Failed to submit ticket.";
        setError(msg);
        return;
      }

      const ticket = data.grievance as GrievanceDTO;
      if (data.source === "fallback") {
        saveGrievanceLocally(ticket);
      }
      setCreatedTicket(ticket);
      setVendorName("");
      setVendorCode("");
      setDescription("");
      setStatusFilter("ALL");
      setSearch("");
      await fetchList("ALL", "");
    } catch {
      setError("Network error while filing complaint. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div>
          <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#E85D04] px-3.5 py-0.5 font-mono text-xs font-bold uppercase text-white shadow-[2px_2px_0_#1F1A17] mb-2">
            Vendor Support Desk
          </span>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] tracking-tight">
            Grievance Redressal
          </h1>
          <p className="text-base font-medium text-[#1F1A17]/75 mt-1 max-w-2xl">
            Report eviction threats, water/electricity issues, licensing delays,
            or harassment. Get an instant tracking ticket ID visible publicly.
          </p>
        </div>

        {/* Big Clear Confirmation Banner when Ticket Created */}
        {createdTicket && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="sticker-lg rounded-3xl bg-[#10B981] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-[#1F1A17] bg-white text-[#10B981]">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold uppercase text-white/90">
                  Complaint Registered Successfully
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                  Tracking Ticket ID:{" "}
                  <span className="rounded-xl border-2 border-[#1F1A17] bg-[#FFB800] text-[#1F1A17] px-3 py-0.5 font-mono">
                    {createdTicket.ticketCode}
                  </span>
                </h2>
              </div>
            </div>
            <p className="text-sm font-semibold text-white/95 sm:max-w-xs">
              Save this ID to track updates from the Town Vending Committee below.
            </p>
          </motion.div>
        )}

        {/* Complaint Form */}
        <form
          onSubmit={handleSubmit}
          className="sticker rounded-[28px] bg-white p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
              Report an Issue
            </h2>
            <p className="text-sm font-medium text-[#1F1A17]/70">
              Choose the issue type below and describe where it happened.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-2xl border-2 border-[#1F1A17] bg-[#FEE2E2] px-4 py-3 text-sm font-bold text-[#991B1B]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Clear Issue Chips */}
          <div>
            <label className="block text-sm font-extrabold text-[#1F1A17] mb-2">
              What happened? *
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {GRIEVANCE_ISSUE_CHIPS.map((chip) => {
                const selected = category === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setCategory(chip.value)}
                    className={cn(
                      "rounded-2xl border-2 border-[#1F1A17] px-4 py-3 text-sm font-extrabold text-left transition-all cursor-pointer",
                      selected
                        ? "shadow-[3px_3px_0_#1F1A17] -translate-y-0.5"
                        : "bg-white hover:bg-[#FFF9EE]"
                    )}
                    style={
                      selected ? { backgroundColor: chip.bg } : undefined
                    }
                  >
                    {selected ? "✓ " : ""}
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                Vendor Name *
              </label>
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="e.g., Kavitha Rao"
                className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-sm font-semibold outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                Vendor ID (Optional)
              </label>
              <input
                type="text"
                value={vendorCode}
                onChange={(e) => setVendorCode(e.target.value.toUpperCase())}
                placeholder="VND-BLR-2026-005"
                className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 font-mono text-sm font-semibold outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
                Bengaluru Zone *
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-sm font-bold outline-none focus:bg-white"
              >
                {BENGALURU_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-extrabold text-[#1F1A17] mb-1.5">
              Describe the Issue *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include exact landmark, date, and details so ward officers can resolve this quickly..."
              className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-4 py-3 text-sm font-semibold outline-none focus:bg-white resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="sticker-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E85D04] px-7 py-3.5 text-base font-extrabold text-white disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Submitting Ticket..." : "Submit Grievance & Get Ticket ID"}
          </button>
        </form>

        {/* Live Public Tracking Table */}
        <section className="sticker rounded-[28px] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 border-b-2 border-[#1F1A17] bg-[#F6EEDB] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                Live Public Tracking Table
              </h2>
              <p className="font-mono text-xs font-bold text-[#1F1A17]/65 mt-0.5">
                {loading
                  ? "Syncing tickets..."
                  : `${grievances.length} complaint ticket${grievances.length === 1 ? "" : "s"}`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1F1A17]/50" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find GRV-101..."
                  className="rounded-xl border-2 border-[#1F1A17] bg-white pl-9 pr-3 py-2 text-xs font-bold outline-none w-44"
                />
              </div>
              {[
                { key: "ALL", label: "All" },
                { key: "OPEN", label: "Open" },
                { key: "IN_REVIEW", label: "In Review" },
                { key: "RESOLVED", label: "Resolved" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={cn(
                    "rounded-full border-2 border-[#1F1A17] px-3 py-1.5 text-xs font-bold cursor-pointer",
                    statusFilter === tab.key
                      ? "bg-[#1F1A17] text-[#FFB800]"
                      : "bg-white hover:bg-[#FFF9EE]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1F1A17] bg-white font-mono text-[11px] font-bold uppercase text-[#1F1A17]/65">
                  <th className="py-3.5 px-6">Ticket ID</th>
                  <th className="py-3.5 px-4">Vendor &amp; Zone</th>
                  <th className="py-3.5 px-4">Issue</th>
                  <th className="py-3.5 px-4">Filed</th>
                  <th className="py-3.5 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1F1A17]/10 text-sm">
                {grievances.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center font-bold text-[#1F1A17]/60"
                    >
                      No grievance tickets found.
                    </td>
                  </tr>
                ) : (
                  grievances.map((g) => (
                    <tr key={g.id} className="hover:bg-[#FFF9EE]/70">
                      <td className="py-4 px-6 font-mono text-sm font-extrabold text-[#E85D04] whitespace-nowrap">
                        {g.ticketCode}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="font-extrabold text-[#1F1A17]">
                          {g.vendorName}
                        </p>
                        <p className="text-xs font-semibold text-[#1F1A17]/65">
                          {g.zone}
                        </p>
                      </td>
                      <td className="py-4 px-4 min-w-[260px] max-w-md">
                        <p className="text-xs font-extrabold text-[#1F1A17] mb-0.5">
                          {g.category}
                        </p>
                        <p className="text-xs font-medium text-[#1F1A17]/75">
                          {g.description}
                        </p>
                        {g.resolutionNote && (
                          <p className="mt-1.5 rounded-lg border border-[#10B981] bg-[#D1FAE5] px-2.5 py-1 text-[11px] font-bold text-[#065F46]">
                            Update: {g.resolutionNote}
                          </p>
                        )}
                      </td>
                      <td className="py-4 px-4 font-mono text-xs font-semibold text-[#1F1A17]/70 whitespace-nowrap">
                        {formatDateShort(g.createdAt)}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <GrievanceStatusPill status={g.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
