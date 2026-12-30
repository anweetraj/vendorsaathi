"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  LogOut,
  RefreshCw,
  Save,
  X,
} from "lucide-react";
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

const ADMIN_SESSION_KEY = "vendorsaathi_admin_unlocked_v1";
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "admin123";

const REJECTION_PRESETS = [
  "Incomplete stall or location details",
  "Duplicate registration found for this vendor",
  "Restricted no-vending zone under BBMP rules",
  "Unable to verify owner identity or mobile number",
];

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
  const [authChecked, setAuthChecked] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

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

  // Reject Reason Modal state
  const [rejectTarget, setRejectTarget] = useState<VendorDTO | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  // Grievance inline resolution notes
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const applyMergedState = (
    nextVendors: VendorDTO[],
    nextGrievances: GrievanceDTO[],
    activeSchemes: number
  ) => {
    setVendors(nextVendors);
    setGrievances(nextGrievances);
    setStats(recomputeStatsClient(nextVendors, activeSchemes, nextGrievances));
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
        ? mergeVendorsWithLocal(
            ((await vRes.json()).vendors ?? []) as VendorDTO[]
          )
        : vendors;
      const mergedGrievances = gRes.ok
        ? mergeGrievancesWithLocal(
            ((await gRes.json()).grievances ?? []) as GrievanceDTO[]
          )
        : grievances;

      applyMergedState(
        mergedVendors,
        mergedGrievances,
        baseStats?.activeSchemes ?? stats.activeSchemes
      );
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        if (window.sessionStorage.getItem(ADMIN_SESSION_KEY) === "1") {
          setUnlocked(true);
        }
      } catch {
        // Ignore storage access errors
      }
      setAuthChecked(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
      } catch {
        // Ignore storage access errors
      }
      setUnlocked(true);
      setPasswordInput("");
      setAuthError(null);
    } else {
      setAuthError("Incorrect admin password. Please try again.");
    }
  };

  const handleLock = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore storage access errors
    }
    setUnlocked(false);
    setPasswordInput("");
    setShowPassword(false);
    setAuthError(null);
  };

  useEffect(() => {
    if (!hasLocalOverrides()) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const mergedV = mergeVendorsWithLocal(initialVendors);
      const mergedG = mergeGrievancesWithLocal(initialGrievances);
      applyMergedState(mergedV, mergedG, initialStats.activeSchemes);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openRejectModal = (vendor: VendorDTO) => {
    setRejectTarget(vendor);
    setRejectionReason(vendor.rejectionReason || "");
    setRejectError(null);
  };

  const updateVendorStatus = async (
    vendor: VendorDTO,
    status: "VERIFIED" | "REJECTED",
    reason?: string
  ) => {
    const cleanReason =
      status === "REJECTED" ? (reason ?? "").trim() : null;

    if (status === "REJECTED" && (!cleanReason || cleanReason.length < 5)) {
      setRejectError("Please provide a rejection reason (at least 5 characters).");
      return;
    }

    setBusyId(vendor.id);
    try {
      const res = await fetch(`/api/vendors/${encodeURIComponent(vendor.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          status === "REJECTED"
            ? { status, rejectionReason: cleanReason }
            : { status, rejectionReason: null }
        ),
      });

      // Handle real DB error vs Vercel cold-instance 404 for browser-created vendors
      if (!res.ok) {
        if (res.status === 404) {
          saveVendorStatusLocally(vendor.vendorCode, status, cleanReason);
          const nextVendors = vendors.map((v) =>
            v.vendorCode === vendor.vendorCode
              ? {
                  ...v,
                  status,
                  rejectionReason: cleanReason,
                  updatedAt: new Date().toISOString(),
                }
              : v
          );
          applyMergedState(nextVendors, grievances, stats.activeSchemes);
          setRejectTarget(null);
          showToast(
            `${vendor.vendorCode} marked ${
              status === "VERIFIED" ? "Verified ✓" : "Rejected"
            }.`
          );
          return;
        }
        const errData = await res.json().catch(() => ({}));
        const msg =
          Array.isArray(errData.issues) && errData.issues[0]?.message
            ? errData.issues[0].message
            : errData.error || "Could not update vendor status.";
        if (status === "REJECTED") {
          setRejectError(msg);
        } else {
          showToast(msg);
        }
        return;
      }

      const data = await res.json();
      if (data.source === "fallback") {
        saveVendorStatusLocally(vendor.vendorCode, status, cleanReason);
      }

      // Immediately update UI state so REJECTED never flashes back to PENDING
      const nextVendors = vendors.map((v) =>
        v.vendorCode === vendor.vendorCode
          ? {
              ...v,
              status,
              rejectionReason: cleanReason,
              updatedAt: new Date().toISOString(),
            }
          : v
      );
      applyMergedState(nextVendors, grievances, stats.activeSchemes);
      setRejectTarget(null);
      setRejectionReason("");
      setRejectError(null);

      await refreshAll();
      showToast(
        `${vendor.vendorCode} marked ${
          status === "VERIFIED" ? "Verified ✓" : "Rejected"
        }.`
      );
    } catch {
      showToast("Network error while updating vendor status.");
    } finally {
      setBusyId(null);
    }
  };

  const updateGrievance = async (
    grievance: GrievanceDTO,
    patch: { status?: string; resolutionNote?: string | null }
  ) => {
    const nextStatus = patch.status ?? grievance.status;
    const nextNote =
      patch.resolutionNote !== undefined
        ? patch.resolutionNote
        : grievance.resolutionNote;

    setBusyId(grievance.id);
    try {
      const res = await fetch(
        `/api/grievances/${encodeURIComponent(grievance.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      );

      if (!res.ok) {
        if (res.status === 404) {
          saveGrievanceStatusLocally(
            grievance.ticketCode,
            nextStatus,
            nextNote
          );
          const nextGrievances = grievances.map((g) =>
            g.ticketCode === grievance.ticketCode
              ? { ...g, status: nextStatus, resolutionNote: nextNote }
              : g
          );
          applyMergedState(vendors, nextGrievances, stats.activeSchemes);
          showToast(`${grievance.ticketCode} updated.`);
          return;
        }
        showToast("Could not update ticket.");
        return;
      }

      const data = await res.json();
      if (data.source === "fallback") {
        saveGrievanceStatusLocally(grievance.ticketCode, nextStatus, nextNote);
      }
      await refreshAll();
      showToast(
        patch.resolutionNote !== undefined
          ? `Note saved on ${grievance.ticketCode}.`
          : `${grievance.ticketCode} moved to ${nextStatus.replace("_", " ")}.`
      );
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
    { label: "Rejected", value: stats.rejectedVendors, bg: "#FEE2E2" },
    {
      label: "Active Tickets",
      value: stats.openGrievances + stats.inReviewGrievances,
      bg: "#FFE8D6",
    },
    { label: "Resolved", value: stats.resolvedGrievances, bg: "#DBEAFE" },
  ];

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FFF9EE] bg-paper-dots flex items-center justify-center p-4">
        <div className="sticker rounded-3xl bg-white px-6 py-4 font-mono text-xs font-bold text-[#1F1A17]">
          Checking admin session...
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-[80vh] bg-[#FFF9EE] bg-paper-dots flex items-center justify-center px-4 py-12">
        <form
          onSubmit={handleUnlock}
          className="sticker-lg w-full max-w-md rounded-[28px] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#1F1A17] bg-[#FFB800] shadow-[3px_3px_0_#1F1A17]">
              <Lock className="h-7 w-7 text-[#1F1A17]" />
            </span>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#3B82F6] pt-1">
              Authority Console
            </p>
            <h1 className="font-display text-3xl font-extrabold text-[#1F1A17]">
              Admin Sign In
            </h1>
            <p className="text-sm font-medium text-[#1F1A17]/70">
              Enter the Admin Password to manage vendor approvals and grievances.
            </p>
          </div>

          {authError && (
            <div className="flex items-start gap-2 rounded-2xl border-2 border-[#1F1A17] bg-[#FEE2E2] px-4 py-3 text-sm font-bold text-[#991B1B]">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-password-input"
              className="block text-sm font-extrabold text-[#1F1A17] mb-1.5"
            >
              Admin Password
            </label>
            <div className="relative">
              <input
                id="admin-password-input"
                type={showPassword ? "text" : "password"}
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (authError) setAuthError(null);
                }}
                placeholder="Enter password"
                autoComplete="current-password"
                autoFocus
                className="w-full rounded-2xl border-2 border-[#1F1A17] bg-[#FFF9EE] pl-4 pr-12 py-3 text-base font-semibold text-[#1F1A17] outline-none focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-lg text-[#1F1A17]/70 hover:text-[#1F1A17] hover:bg-[#F6EEDB] transition-colors cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="sticker-btn w-full rounded-2xl bg-[#E85D04] py-3.5 text-base font-extrabold text-white cursor-pointer"
          >
            Unlock Admin Dashboard
          </button>
        </form>
      </div>
    );
  }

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
              Approve vendor carts, give rejection reasons, and update grievance tickets live.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={refreshAll}
              disabled={syncing}
              className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
            >
              <RefreshCw className={cn("h-4 w-4", syncing && "animate-spin")} />
              Refresh Data
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="sticker-btn inline-flex items-center gap-2 rounded-2xl bg-[#FEE2E2] px-4 py-2.5 text-sm font-extrabold text-[#991B1B] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Lock Admin
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              className="sticker rounded-2xl p-4"
              style={{ backgroundColor: k.bg }}
            >
              <p className="text-xs font-bold text-[#1F1A17]/75">{k.label}</p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#1F1A17] mt-1 tabular-nums">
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
                        <td className="py-3.5 px-6 min-w-[240px]">
                          <div className="flex items-start gap-3">
                            <MiniCartAvatar
                              category={v.category}
                              className="h-10 w-10 rounded-xl shadow-none"
                            />
                            <div>
                              <p className="font-extrabold text-[#1F1A17]">
                                {v.stallName}
                              </p>
                              <p className="text-xs font-semibold text-[#1F1A17]/65 flex flex-wrap items-center gap-1.5">
                                <span>
                                  {v.fullName} · {v.category}
                                </span>
                                {v.phoneVerified && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#059669]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    OTP
                                  </span>
                                )}
                              </p>
                              {v.status === "REJECTED" && v.rejectionReason && (
                                <p className="mt-1.5 rounded-lg border border-[#DC2626]/40 bg-[#FEE2E2] px-2.5 py-1 text-[11px] font-bold text-[#991B1B]">
                                  Reason: {v.rejectionReason}
                                </p>
                              )}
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
                                onClick={() => openRejectModal(v)}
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
              Update status or save an authority note — syncs immediately with the public tracker
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[#1F1A17] font-mono text-[11px] font-bold uppercase text-[#1F1A17]/65">
                  <th className="py-3.5 px-6">Ticket</th>
                  <th className="py-3.5 px-4">Reporter</th>
                  <th className="py-3.5 px-4">Issue &amp; Resolution Note</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-[#1F1A17]/10 text-sm">
                {grievances.map((g) => {
                  const draft = noteDrafts[g.id] ?? g.resolutionNote ?? "";
                  const busy = busyId === g.id;
                  return (
                    <tr key={g.id} className="hover:bg-[#FFF9EE]/70 align-top">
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
                      <td className="py-4 px-4 min-w-[280px] max-w-md space-y-2">
                        <div>
                          <p className="text-xs font-extrabold text-[#1F1A17]">
                            {g.category}
                          </p>
                          <p className="text-xs font-medium text-[#1F1A17]/75 mt-0.5">
                            {g.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={draft}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [g.id]: e.target.value,
                              }))
                            }
                            placeholder="Add public resolution note..."
                            className="flex-1 rounded-xl border-2 border-[#1F1A17]/40 bg-[#FFF9EE] px-2.5 py-1.5 text-[11px] font-semibold outline-none focus:border-[#1F1A17] focus:bg-white"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              updateGrievance(g, {
                                resolutionNote: draft.trim() || null,
                              })
                            }
                            title="Save note"
                            className="inline-flex items-center gap-1 rounded-xl border-2 border-[#1F1A17] bg-white px-2.5 py-1.5 text-[11px] font-extrabold hover:bg-[#FFB800] disabled:opacity-50 cursor-pointer"
                          >
                            <Save className="h-3 w-3" />
                            Save
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <GrievanceStatusPill status={g.status} />
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <select
                          aria-label={`Update status for ${g.ticketCode}`}
                          value={g.status}
                          disabled={busy}
                          onChange={(e) =>
                            updateGrievance(g, { status: e.target.value })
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Reject Application Reason Modal */}
      <AnimatePresence>
        {rejectTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRejectTarget(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[28px] border-[3px] border-[#1F1A17] bg-[#FFF9EE] p-6 sm:p-7 shadow-[8px_8px_0_#1F1A17] space-y-5"
            >
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                aria-label="Close rejection modal"
                className="sticker-btn absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="pr-10">
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#FEE2E2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#991B1B] uppercase">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Reject Application
                </span>
                <h2 className="font-display text-2xl font-extrabold text-[#1F1A17] mt-2">
                  {rejectTarget.stallName}
                </h2>
                <p className="text-xs font-mono font-bold text-[#E85D04]">
                  {rejectTarget.vendorCode} · {rejectTarget.fullName}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1A17]">
                  Quick reasons:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {REJECTION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setRejectionReason(preset);
                        setRejectError(null);
                      }}
                      className={cn(
                        "rounded-full border-2 border-[#1F1A17] px-3 py-1 text-[11px] font-bold cursor-pointer",
                        rejectionReason === preset
                          ? "bg-[#FFB800]"
                          : "bg-white hover:bg-[#F6EEDB]"
                      )}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="rejection-reason-textarea"
                  className="block text-sm font-extrabold text-[#1F1A17] mb-1.5"
                >
                  Reason shown to the vendor *
                </label>
                <textarea
                  id="rejection-reason-textarea"
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (rejectError) setRejectError(null);
                  }}
                  placeholder="Clearly explain why this application is rejected so the vendor can fix it..."
                  className="w-full rounded-2xl border-2 border-[#1F1A17] bg-white p-3.5 text-sm font-semibold text-[#1F1A17] outline-none resize-none"
                />
                {rejectError && (
                  <p className="mt-1.5 text-xs font-bold text-[#991B1B] flex items-center gap-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {rejectError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="sticker-btn rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-[#1F1A17] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyId === rejectTarget.id}
                  onClick={() =>
                    updateVendorStatus(rejectTarget, "REJECTED", rejectionReason)
                  }
                  className="sticker-btn inline-flex items-center gap-1.5 rounded-2xl bg-[#DC2626] px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  Confirm Rejection
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
