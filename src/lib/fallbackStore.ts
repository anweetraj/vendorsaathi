import {
  BENGALURU_ZONES,
  type GrievanceDTO,
  type SchemeDTO,
  type StatsDTO,
  type VendorDTO,
} from "./constants";
import { SEED_GRIEVANCES, SEED_SCHEMES, SEED_VENDORS } from "./seedData";

interface MemoryStore {
  vendors: VendorDTO[];
  schemes: SchemeDTO[];
  grievances: GrievanceDTO[];
}

const globalForStore = globalThis as unknown as {
  vendorSaathiFallbackStore: MemoryStore | undefined;
};

function getStore(): MemoryStore {
  if (!globalForStore.vendorSaathiFallbackStore) {
    globalForStore.vendorSaathiFallbackStore = {
      vendors: SEED_VENDORS.map((v) => ({ ...v })),
      schemes: SEED_SCHEMES.map((s) => ({
        ...s,
        documents: [...s.documents],
        questions: s.questions.map((q) => ({ ...q })),
      })),
      grievances: SEED_GRIEVANCES.map((g) => ({ ...g })),
    };
  }
  return globalForStore.vendorSaathiFallbackStore;
}

export function computeStatsFromLists(
  vendors: VendorDTO[],
  activeSchemes: number,
  grievances: GrievanceDTO[]
): StatsDTO {
  const zoneCounts: Record<string, number> = {};
  for (const zone of BENGALURU_ZONES) {
    zoneCounts[zone] = 0;
  }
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

export function filterVendorsList(
  rows: VendorDTO[],
  filters?: {
    search?: string | null;
    category?: string | null;
    zone?: string | null;
    status?: string | null;
  }
): VendorDTO[] {
  let result = rows;
  if (filters?.category && filters.category !== "ALL") {
    result = result.filter((v) => v.category === filters.category);
  }
  if (filters?.zone && filters.zone !== "ALL") {
    result = result.filter((v) => v.zone === filters.zone);
  }
  if (filters?.status && filters.status !== "ALL") {
    result = result.filter((v) => v.status === filters.status);
  }
  const q = filters?.search?.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (v) =>
        v.fullName.toLowerCase().includes(q) ||
        v.stallName.toLowerCase().includes(q) ||
        v.vendorCode.toLowerCase().includes(q) ||
        v.zone.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        (v.landmark ?? "").toLowerCase().includes(q)
    );
  }
  return [...result].sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
}

export function filterGrievancesList(
  rows: GrievanceDTO[],
  filters?: {
    status?: string | null;
    category?: string | null;
    search?: string | null;
  }
): GrievanceDTO[] {
  let result = rows;
  if (filters?.status && filters.status !== "ALL") {
    result = result.filter((g) => g.status === filters.status);
  }
  if (filters?.category && filters.category !== "ALL") {
    result = result.filter((g) => g.category === filters.category);
  }
  const q = filters?.search?.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (g) =>
        g.ticketCode.toLowerCase().includes(q) ||
        g.vendorName.toLowerCase().includes(q) ||
        (g.vendorCode ?? "").toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.zone.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
    );
  }
  return [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function fallbackGetStats(): StatsDTO {
  const store = getStore();
  return computeStatsFromLists(
    store.vendors,
    store.schemes.filter((s) => s.active).length,
    store.grievances
  );
}

export function fallbackListVendors(filters?: {
  search?: string | null;
  category?: string | null;
  zone?: string | null;
  status?: string | null;
}): VendorDTO[] {
  return filterVendorsList(getStore().vendors, filters);
}

export function fallbackFindVendor(idOrCode: string): VendorDTO | null {
  return (
    getStore().vendors.find(
      (v) => v.id === idOrCode || v.vendorCode === idOrCode
    ) ?? null
  );
}

function nextVendorCode(existing: Array<{ vendorCode: string }>): string {
  let maxNum = 0;
  for (const row of existing) {
    const match = row.vendorCode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `VND-BLR-2026-${String(Math.max(maxNum + 1, 1)).padStart(3, "0")}`;
}

export function fallbackCreateVendor(input: {
  fullName: string;
  phone: string;
  phoneVerified?: boolean;
  aadhaarLast4: string;
  stallName: string;
  category: string;
  zone: string;
  landmark?: string | null;
  operatingHours: string;
  yearsActive?: number;
  fssaiRegistered?: boolean;
}): VendorDTO {
  const store = getStore();
  const now = new Date().toISOString();
  const vendorCode = nextVendorCode(store.vendors);
  const vendor: VendorDTO = {
    id: `mem-vnd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    vendorCode,
    fullName: input.fullName,
    phone: input.phone,
    phoneVerified: Boolean(input.phoneVerified),
    aadhaarLast4: input.aadhaarLast4,
    stallName: input.stallName,
    category: input.category,
    zone: input.zone,
    landmark: input.landmark || null,
    operatingHours: input.operatingHours,
    yearsActive: input.yearsActive ?? 1,
    status: "PENDING",
    rejectionReason: null,
    svanidhiEligible: true,
    fssaiRegistered: input.fssaiRegistered ?? false,
    issuedAt: now,
    updatedAt: now,
  };
  store.vendors.unshift(vendor);
  return vendor;
}

export function fallbackUpdateVendor(
  idOrCode: string,
  patch: Partial<
    Pick<
      VendorDTO,
      | "status"
      | "rejectionReason"
      | "phoneVerified"
      | "svanidhiEligible"
      | "fssaiRegistered"
      | "stallName"
      | "operatingHours"
      | "landmark"
    >
  >
): VendorDTO | null {
  const store = getStore();
  const idx = store.vendors.findIndex(
    (v) => v.id === idOrCode || v.vendorCode === idOrCode
  );
  if (idx === -1) return null;
  const nextRejectionReason =
    patch.status === "VERIFIED" || patch.status === "PENDING"
      ? null
      : patch.rejectionReason !== undefined
      ? patch.rejectionReason
      : store.vendors[idx].rejectionReason;
  const updated: VendorDTO = {
    ...store.vendors[idx],
    ...patch,
    rejectionReason: nextRejectionReason,
    updatedAt: new Date().toISOString(),
  };
  store.vendors[idx] = updated;
  return updated;
}

export function fallbackDeleteVendor(idOrCode: string): string | null {
  const store = getStore();
  const idx = store.vendors.findIndex(
    (v) => v.id === idOrCode || v.vendorCode === idOrCode
  );
  if (idx === -1) return null;
  const [removed] = store.vendors.splice(idx, 1);
  return removed.id;
}

export function fallbackListSchemes(): SchemeDTO[] {
  return [...getStore().schemes]
    .filter((s) => s.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function fallbackListGrievances(filters?: {
  status?: string | null;
  category?: string | null;
  search?: string | null;
}): GrievanceDTO[] {
  return filterGrievancesList(getStore().grievances, filters);
}

export function fallbackFindGrievance(idOrCode: string): GrievanceDTO | null {
  const upper = idOrCode.toUpperCase();
  return (
    getStore().grievances.find(
      (g) => g.id === idOrCode || g.ticketCode.toUpperCase() === upper
    ) ?? null
  );
}

function nextTicketCode(existing: Array<{ ticketCode: string }>): string {
  let maxNum = 100;
  for (const row of existing) {
    const match = row.ticketCode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `GRV-${maxNum + 1}`;
}

export function fallbackCreateGrievance(input: {
  vendorName: string;
  vendorCode?: string | null;
  zone: string;
  category: string;
  description: string;
}): GrievanceDTO {
  const store = getStore();
  const now = new Date().toISOString();
  const normalizedCode = input.vendorCode?.trim().toUpperCase() || null;
  const matched = normalizedCode
    ? store.vendors.find((v) => v.vendorCode === normalizedCode)
    : undefined;

  const grievance: GrievanceDTO = {
    id: `mem-grv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    ticketCode: nextTicketCode(store.grievances),
    vendorName: input.vendorName,
    vendorCode: normalizedCode,
    vendorId: matched?.id ?? null,
    zone: input.zone,
    category: input.category,
    description: input.description,
    status: "OPEN",
    resolutionNote: null,
    createdAt: now,
    updatedAt: now,
  };
  store.grievances.unshift(grievance);
  return grievance;
}

export function fallbackUpdateGrievance(
  idOrCode: string,
  patch: Partial<Pick<GrievanceDTO, "status" | "resolutionNote">>
): GrievanceDTO | null {
  const store = getStore();
  const upper = idOrCode.toUpperCase();
  const idx = store.grievances.findIndex(
    (g) => g.id === idOrCode || g.ticketCode.toUpperCase() === upper
  );
  if (idx === -1) return null;
  const updated: GrievanceDTO = {
    ...store.grievances[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  store.grievances[idx] = updated;
  return updated;
}

export { nextVendorCode, nextTicketCode };
