"use client";

import React, { useEffect, useState } from "react";
import { Check, IdCard, RefreshCw, X } from "lucide-react";
import {
  GRIEVANCE_STATUSES,
  cn,
  formatDateShort,
  type GrievanceDTO,
  type StatsDTO,
  type VendorDTO,
} from "@/lib/constants";
import {
  hasLocalOverrides,
  mergeGrievancesWithLocal,
  mergeVendorsWithLocal,
  recomputeStatsClient,
  saveGrievanceStatusLocally,
  saveVendorStatusLocally,
} from "@/lib/localCache";
import { MiniCartAvatar } from "./ThelaIllustrations";
import { GrievanceStatusPill, VendorStatusPill } from "./StatusPill";
import { IdCardModal } from "./IdCardModal";

interface AdminClientProps {
  initialStats: StatsDTO;
  initialVendors: VendorDTO[];
  initialGrievances: GrievanceDTO[];
}

export function AdminClient({
  initialStats,
  initialVendors,
  initialGrievances,
}: AdminClientProps) {
  const [stats, setStats] = useState<StatsDTO>(initialStats);
  const [vendors, setVendors] = useState<VendorDTO[]>(initialVendors);
  const [grievances, setGrievances] =
    useState<GrievanceDTO[]>(initialGrievances);
  const [vendorTab, setVendorTab] = useState<
    "ALL" | "PENDING" | "VERIFIED" | "REJECTED"
  >("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<VendorDTO | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const refreshAll = async () => {
    setSyncing(true);
    try {
      const [sRes, vRes, gRes] = await Promise.all([
        fetch("/api/stats", { cache: "no-store" }),
        fetch("/api/vendors", { cache: "no-store" }),
        fetch("/api/grievances", { cache: "no-store" }),
      ]);
      const baseStats: StatsDTO | null = sRes.ok ? await sRes.json() : null;
      const mergedVendors = vRes.ok
        ? mergeVendorsWithLocal(((await vRes.json()).vendors ?? []) as VendorDTO[])
        : vendors;
      const mergedGrievances = gRes.ok
        ? mergeGrievancesWithLocal(
            ((await gRes.json()).grievances ?? []) as GrievanceDTO[]
          )
        : grievances;

      setVendors(mergedVendors);
      setGrievances(mergedGrievances);
      setStats(
        recomputeStatsClient(
          mergedVendors,
          baseStats?.activeSchemes ?? stats.activeSchemes,
          mergedGrievances
        )
      );
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    if (!hasLocalOverrides()) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const mergedV = mergeVendorsWithLocal(initialVendors);
      const mergedG = mergeGrievancesWithLocal(initialGrievances);
      setVendors(mergedV);
      setGrievances(mergedG);
      setStats(
        recomputeStatsClient(mergedV, initialStats.activeSchemes, mergedG)
      );
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateVendorStatus = async (
    vendor: VendorDTO,
    status: "VERIFIED" | "REJECTED"
  ) => {
    setBusyId(vendor.id);
    try {
      const res = await fetch(`/api/vendors/${vendor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        showToast("Could not update vendor status.");
        return;
      }
      const data = await res.json();
      if (data.source === "fallback") {
        saveVendorStatusLocally(vendor.vendorCode, status);
      }
      await refreshAll();
      showToast(
        `${vendor.vendorCode} marked ${status === "VERIFIED" ? "Verified ✓" : "Rejected"}.`
      );
    } finally {
      setBusyId(null);
    }
  };

  const updateGrievanceStatus = async (
    grievance: GrievanceDTO,
    status: string
  ) => {
    setBusyId(grievance.id);
    try {
      const res = await fetch(`/api/grievances/${grievance.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        showToast("Could not update ticket.");
        return;
      }
      const data = await res.json();
      if (data.source === "fallback") {
        saveGrievanceStatusLocally(grievance.ticketCode, status);
      }
      await refreshAll();
      showToast(`${grievance.ticketCode} moved to ${status.replace("_", " ")}.`);
    } finally {
      setBusyId(null);
    }
  };

  const visibleVendors = (
    vendorTab === "ALL" ? vendors : vendors.filter((v) => v.status === vendorTab)
  )
    .slice()
    .sort((a, b) => {
      const rank: Record<string, number> = {
        PENDING: 0,
        VERIFIED: 1,
        REJECTED: 2,
      };
      return (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
    });

  const kpis = [
    { label: "Total Vendors", value: stats.totalVendors, bg: "#FFFFFF" },
    { label: "Pending Review", value: stats.pendingVendors, bg: "#FFB800" },
    { label: "Verified IDs", value: stats.verifiedVendors, bg: "#D1FAE5" },
    {
      label: "Active Tickets",
      value: stats.openGrievances + stats.inReviewGrievances,
      bg: "#FFE8D6",
    },
    { label: "Resolved", value: stats.resolvedGrievances, bg: "#DBEAFE" },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full border-2 border-[#1F1A17] bg-[#3B82F6] px-3.5 py-0.5 font-mono text-xs font-bold uppercase text-white shadow-[2px_2px_0_#1F1A17] mb-2">
              Authority Console
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#1F1A17] tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-base font-medium text-[#1F1A17]/75 mt-1">
              Approve vendor carts and update grievance ticket status live.
            </p>
          </div>
          <button
            type="button"
            onClick={refreshAll}
            disabled={syncing}
            className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
            Refresh Data
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="sticker rounded-2xl p-5"
              style={{ backgroundColor: k.bg }}
            >
              <p className="text-xs font-bold text-[#1F1A17]/75">{k.label}</p>
              <p className="font-display text-4xl font-extrabold text-[#1F1A17] mt-1 tabular-nums">
                {k.value}
              </p>
            </div>
          ))}
        </div>

        {/* Vendor Registrations Table */}
        <section className="sticker rounded-[28px] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 border-b-2 border-[#1F1A17] bg-[#F6EEDB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                Vendor Registrations
              </h2>
              <p className="text-xs font-bold text-[#1F1A17]/65">
                Pending registrations appear first for fast approval
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "PENDING", "VERIFIED", "REJECTED"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setVendorTab(tab)}
                    className={cn(
                      "rounded-full border-2 border-[#1F1A17] px-3 py-1 text-xs font-bold cursor-pointer",
                      vendorTab === tab
                        ? "bg-[#FFB800] text-[#1F1A17] shadow-[2px_2px_0_#1F1A17]"
                        : "bg-white hover:bg-[#FFF9EE]"
                    )}
                  >
                    {tab === "ALL"
                      ? `All (${vendors.length})`
                      : tab === "PENDING"
                      ? `Pending (${stats.pendingVendors})`
                      : tab === "VERIFIED"
                      ? `Verified (${stats.verifiedVendors})`
                      : `Rejected (${stats.rejectedVendors})`}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1F1A17] font-mono text-[11px] font-bold uppercase text-[#1F1A17]/65">
                  <th className="py-3.5 px-6">Vendor &amp; Cart</th>
                  <th className="py-3.5 px-4">ID Code</th>
                  <th className="py-3.5 px-4">Zone</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1F1A17]/10 text-sm">
                {visibleVendors.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center font-bold text-[#1F1A17]/60"
                    >
                      No vendor records in this filter.
                    </td>
                  </tr>
                ) : (
                  visibleVendors.map((v) => {
                    const busy = busyId === v.id;
                    return (
                      <tr key={v.id} className="hover:bg-[#FFF9EE]/70">
                        <td className="py-3.5 px-6 min-w-[220px]">
                          <div className="flex items-center gap-3">
                            <MiniCartAvatar
                              category={v.category}
                              className="h-10 w-10 rounded-xl shadow-none"
                            />
                            <div>
                              <p className="font-extrabold text-[#1F1A17]">
                                {v.stallName}
                              </p>
                              <p className="text-xs font-semibold text-[#1F1A17]/65">
                                {v.fullName} · {v.category}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#E85D04] whitespace-nowrap">
                          {v.vendorCode}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-bold whitespace-nowrap">
                          {v.zone}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <VendorStatusPill status={v.status} />
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedVendor(v)}
                              className="sticker-btn inline-flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-xs font-extrabold cursor-pointer"
                            >
                              <IdCard className="h-3.5 w-3.5" />
                              ID
                            </button>
                            {v.status !== "VERIFIED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => updateVendorStatus(v, "VERIFIED")}
                                className="sticker-btn inline-flex items-center gap-1 rounded-xl bg-[#10B981] px-3 py-1.5 text-xs font-extrabold text-white disabled:opacity-50 cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </button>
                            )}
                            {v.status !== "REJECTED" && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => updateVendorStatus(v, "REJECTED")}
                                className="sticker-btn inline-flex items-center gap-1 rounded-xl bg-[#FEE2E2] px-3 py-1.5 text-xs font-extrabold text-[#991B1B] disabled:opacity-50 cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Grievances Table */}
        <section className="sticker rounded-[28px] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 border-b-2 border-[#1F1A17] bg-[#F6EEDB]">
            <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
              Grievance Resolution Queue
            </h2>
            <p className="text-xs font-bold text-[#1F1A17]/65">
              Update status dropdown to sync immediately with the public tracker
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1F1A17] font-mono text-[11px] font-bold uppercase text-[#1F1A17]/65">
                  <th className="py-3.5 px-6">Ticket</th>
                  <th className="py-3.5 px-4">Reporter</th>
                  <th className="py-3.5 px-4">Issue Summary</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1F1A17]/10 text-sm">
                {grievances.map((g) => (
                  <tr key={g.id} className="hover:bg-[#FFF9EE]/70">
                    <td className="py-4 px-6 whitespace-nowrap">
                      <p className="font-mono text-sm font-extrabold text-[#E85D04]">
                        {g.ticketCode}
                      </p>
                      <p className="font-mono text-[10px] font-semibold text-[#1F1A17]/55">
                        {formatDateShort(g.createdAt)}
                      </p>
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
                      <p className="text-xs font-extrabold text-[#1F1A17]">
                        {g.category}
                      </p>
                      <p className="text-xs font-medium text-[#1F1A17]/75 mt-0.5 line-clamp-2">
                        {g.description}
                      </p>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <GrievanceStatusPill status={g.status} />
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <select
                        aria-label={`Update status for ${g.ticketCode}`}
                        value={g.status}
                        disabled={busyId === g.id}
                        onChange={(e) =>
                          updateGrievanceStatus(g, e.target.value)
                        }
                        className="rounded-xl border-2 border-[#1F1A17] bg-[#FFF9EE] px-3 py-2 text-xs font-extrabold outline-none focus:bg-white cursor-pointer"
                      >
                        {GRIEVANCE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st === "OPEN"
                              ? "Open"
                              : st === "IN_REVIEW"
                              ? "In Review"
                              : "Resolved"}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 sticker rounded-2xl bg-[#1F1A17] px-5 py-3 text-sm font-extrabold text-[#FFB800]">
          {toast}
        </div>
      )}

      <IdCardModal
        vendor={selectedVendor}
        onClose={() => setSelectedVendor(null)}
      />
    </div>
  );
}
