"use client";

import {
  BENGALURU_ZONES,
  type GrievanceDTO,
  type StatsDTO,
  type VendorDTO,
} from "./constants";

const VENDORS_KEY = "vendorsaathi_vendors_v1";
const VENDOR_PATCHES_KEY = "vendorsaathi_vendor_patches_v1";
const GRIEVANCES_KEY = "vendorsaathi_grievances_v1";
const GRIEVANCE_PATCHES_KEY = "vendorsaathi_grievance_patches_v1";

interface VendorPatch {
  status: string;
  rejectionReason?: string | null;
}

interface GrievancePatch {
  status: string;
  resolutionNote?: string | null;
}

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

function normalizeVendorPatch(raw: string | VendorPatch | undefined): VendorPatch | undefined {
  if (!raw) return undefined;
  if (typeof raw === "string") return { status: raw };
  return raw;
}

function normalizeGrievancePatch(
  raw: string | GrievancePatch | undefined
): GrievancePatch | undefined {
  if (!raw) return undefined;
  if (typeof raw === "string") return { status: raw };
  return raw;
}

export function saveVendorLocally(vendor: VendorDTO): void {
  const existing = safeRead<VendorDTO[]>(VENDORS_KEY, []);
  const filtered = existing.filter(
    (v) => v.vendorCode !== vendor.vendorCode && v.id !== vendor.id
  );
  safeWrite(VENDORS_KEY, [vendor, ...filtered]);
}

export function saveVendorStatusLocally(
  vendorCode: string,
  status: string,
  rejectionReason?: string | null
): void {
  const patches = safeRead<Record<string, string | VendorPatch>>(
    VENDOR_PATCHES_KEY,
    {}
  );
  const nextReason = status === "REJECTED" ? (rejectionReason ?? null) : null;
  patches[vendorCode] = { status, rejectionReason: nextReason };
  safeWrite(VENDOR_PATCHES_KEY, patches);

  const existing = safeRead<VendorDTO[]>(VENDORS_KEY, []);
  let changed = false;
  const next = existing.map((v) => {
    if (v.vendorCode === vendorCode) {
      changed = true;
      return {
        ...v,
        status,
        rejectionReason: nextReason,
        updatedAt: new Date().toISOString(),
      };
    }
    return v;
  });
  if (changed) safeWrite(VENDORS_KEY, next);
}

export function mergeVendorsWithLocal(serverVendors: VendorDTO[]): VendorDTO[] {
  if (typeof window === "undefined") return serverVendors;
  const localCreated = safeRead<VendorDTO[]>(VENDORS_KEY, []);
  const rawPatches = safeRead<Record<string, string | VendorPatch>>(
    VENDOR_PATCHES_KEY,
    {}
  );

  const byCode = new Map<string, VendorDTO>();
  for (const v of serverVendors) {
    const patch = normalizeVendorPatch(rawPatches[v.vendorCode]);
    byCode.set(
      v.vendorCode,
      patch
        ? {
            ...v,
            status: patch.status,
            rejectionReason:
              patch.status === "REJECTED"
                ? (patch.rejectionReason ?? v.rejectionReason ?? null)
                : null,
          }
        : v
    );
  }
  for (const v of localCreated) {
    if (!byCode.has(v.vendorCode)) {
      const patch = normalizeVendorPatch(rawPatches[v.vendorCode]);
      byCode.set(
        v.vendorCode,
        patch
          ? {
              ...v,
              status: patch.status,
              rejectionReason:
                patch.status === "REJECTED"
                  ? (patch.rejectionReason ?? v.rejectionReason ?? null)
                  : null,
            }
          : v
      );
    }
  }
  return Array.from(byCode.values()).sort((a, b) =>
    b.issuedAt.localeCompare(a.issuedAt)
  );
}

export function filterVendorsClient(
  vendors: VendorDTO[],
  opts: { search?: string; category?: string; zone?: string; onlyVerified?: boolean }
): VendorDTO[] {
  let out = vendors;
  if (opts.category && opts.category !== "ALL") {
    out = out.filter((v) => v.category === opts.category);
  }
  if (opts.zone && opts.zone !== "ALL") {
    out = out.filter((v) => v.zone === opts.zone);
  }
  if (opts.onlyVerified) {
    out = out.filter((v) => v.status === "VERIFIED");
  }
  const q = opts.search?.trim().toLowerCase();
  if (q) {
    out = out.filter(
      (v) =>
        v.fullName.toLowerCase().includes(q) ||
        v.stallName.toLowerCase().includes(q) ||
        v.vendorCode.toLowerCase().includes(q) ||
        v.zone.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        (v.landmark ?? "").toLowerCase().includes(q)
    );
  }
  return out;
}

export function saveGrievanceLocally(grievance: GrievanceDTO): void {
  const existing = safeRead<GrievanceDTO[]>(GRIEVANCES_KEY, []);
  const filtered = existing.filter(
    (g) => g.ticketCode !== grievance.ticketCode && g.id !== grievance.id
  );
  safeWrite(GRIEVANCES_KEY, [grievance, ...filtered]);
}

export function saveGrievanceStatusLocally(
  ticketCode: string,
  status: string,
  resolutionNote?: string | null
): void {
  const patches = safeRead<Record<string, string | GrievancePatch>>(
    GRIEVANCE_PATCHES_KEY,
    {}
  );
  const prev = normalizeGrievancePatch(patches[ticketCode]);
  const nextNote =
    resolutionNote !== undefined ? resolutionNote : (prev?.resolutionNote ?? null);
  patches[ticketCode] = { status, resolutionNote: nextNote };
  safeWrite(GRIEVANCE_PATCHES_KEY, patches);

  const existing = safeRead<GrievanceDTO[]>(GRIEVANCES_KEY, []);
  let changed = false;
  const next = existing.map((g) => {
    if (g.ticketCode === ticketCode) {
      changed = true;
      return {
        ...g,
        status,
        resolutionNote: nextNote,
        updatedAt: new Date().toISOString(),
      };
    }
    return g;
  });
  if (changed) safeWrite(GRIEVANCES_KEY, next);
}

export function mergeGrievancesWithLocal(
  serverGrievances: GrievanceDTO[]
): GrievanceDTO[] {
  if (typeof window === "undefined") return serverGrievances;
  const localCreated = safeRead<GrievanceDTO[]>(GRIEVANCES_KEY, []);
  const rawPatches = safeRead<Record<string, string | GrievancePatch>>(
    GRIEVANCE_PATCHES_KEY,
    {}
  );

  const byCode = new Map<string, GrievanceDTO>();
  for (const g of serverGrievances) {
    const patch = normalizeGrievancePatch(rawPatches[g.ticketCode]);
    byCode.set(
      g.ticketCode,
      patch
        ? {
            ...g,
            status: patch.status,
            resolutionNote:
              patch.resolutionNote !== undefined
                ? patch.resolutionNote
                : g.resolutionNote,
          }
        : g
    );
  }
  for (const g of localCreated) {
    if (!byCode.has(g.ticketCode)) {
      const patch = normalizeGrievancePatch(rawPatches[g.ticketCode]);
      byCode.set(
        g.ticketCode,
        patch
          ? {
              ...g,
              status: patch.status,
              resolutionNote:
                patch.resolutionNote !== undefined
                  ? patch.resolutionNote
                  : g.resolutionNote,
            }
          : g
      );
    }
  }
  return Array.from(byCode.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function hasLocalOverrides(): boolean {
  if (typeof window === "undefined") return false;
  return (
    safeRead<VendorDTO[]>(VENDORS_KEY, []).length > 0 ||
    Object.keys(safeRead<Record<string, unknown>>(VENDOR_PATCHES_KEY, {})).length > 0 ||
    safeRead<GrievanceDTO[]>(GRIEVANCES_KEY, []).length > 0 ||
    Object.keys(safeRead<Record<string, unknown>>(GRIEVANCE_PATCHES_KEY, {})).length > 0
  );
}

export function recomputeStatsClient(
  vendors: VendorDTO[],
  activeSchemes: number,
  grievances: GrievanceDTO[]
): StatsDTO {
  const zoneCounts: Record<string, number> = {};
  for (const z of BENGALURU_ZONES) zoneCounts[z] = 0;
  const categoryCounts: Record<string, number> = {};

  let verifiedVendors = 0;
  let pendingVendors = 0;
  let rejectedVendors = 0;
  for (const v of vendors) {
    if (v.status === "VERIFIED") verifiedVendors++;
    else if (v.status === "PENDING") pendingVendors++;
    else if (v.status === "REJECTED") rejectedVendors++;
    zoneCounts[v.zone] = (zoneCounts[v.zone] ?? 0) + 1;
    categoryCounts[v.category] = (categoryCounts[v.category] ?? 0) + 1;
  }

  let openGrievances = 0;
  let inReviewGrievances = 0;
  let resolvedGrievances = 0;
  for (const g of grievances) {
    if (g.status === "OPEN") openGrievances++;
    else if (g.status === "IN_REVIEW") inReviewGrievances++;
    else if (g.status === "RESOLVED") resolvedGrievances++;
  }

  return {
    totalVendors: vendors.length,
    verifiedVendors,
    pendingVendors,
    rejectedVendors,
    activeSchemes,
    totalGrievances: grievances.length,
    openGrievances,
    inReviewGrievances,
    resolvedGrievances,
    zoneCounts,
    categoryCounts,
  };
}
