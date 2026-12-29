import { prisma } from "./prisma";
import {
  BENGALURU_ZONES,
  type GrievanceDTO,
  type SchemeDTO,
  type SchemeQuestion,
  type StatsDTO,
  type VendorDTO,
} from "./constants";

function serializeVendor(v: {
  id: string;
  vendorCode: string;
  fullName: string;
  phone: string;
  aadhaarLast4: string;
  stallName: string;
  category: string;
  zone: string;
  landmark: string | null;
  operatingHours: string;
  yearsActive: number;
  status: string;
  svanidhiEligible: boolean;
  fssaiRegistered: boolean;
  issuedAt: Date;
  updatedAt: Date;
}): VendorDTO {
  return {
    ...v,
    issuedAt: v.issuedAt.toISOString(),
    updatedAt: v.updatedAt.toISOString(),
  };
}

function serializeGrievance(g: {
  id: string;
  ticketCode: string;
  vendorName: string;
  vendorCode: string | null;
  vendorId: string | null;
  zone: string;
  category: string;
  description: string;
  status: string;
  resolutionNote: string | null;
  createdAt: Date;
  updatedAt: Date;
}): GrievanceDTO {
  return {
    ...g,
    createdAt: g.createdAt.toISOString(),
    updatedAt: g.updatedAt.toISOString(),
  };
}

function safeParseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getStats(): Promise<StatsDTO> {
  const [vendors, activeSchemes, grievances] = await Promise.all([
    prisma.vendor.findMany({
      select: { status: true, zone: true, category: true },
    }),
    prisma.scheme.count({ where: { active: true } }),
    prisma.grievance.findMany({
      select: { status: true },
    }),
  ]);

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

export async function listVendors(filters?: {
  search?: string | null;
  category?: string | null;
  zone?: string | null;
  status?: string | null;
}): Promise<VendorDTO[]> {
  const where: Record<string, unknown> = {};

  if (filters?.category && filters.category !== "ALL") {
    where.category = filters.category;
  }
  if (filters?.zone && filters.zone !== "ALL") {
    where.zone = filters.zone;
  }
  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }

  const rows = await prisma.vendor.findMany({
    where,
    orderBy: [{ issuedAt: "desc" }],
  });

  const q = filters?.search?.trim().toLowerCase();
  const filtered = q
    ? rows.filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.stallName.toLowerCase().includes(q) ||
          v.vendorCode.toLowerCase().includes(q) ||
          v.zone.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q) ||
          (v.landmark ?? "").toLowerCase().includes(q)
      )
    : rows;

  return filtered.map(serializeVendor);
}

export async function listSchemes(): Promise<SchemeDTO[]> {
  const rows = await prisma.scheme.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return rows.map((s) => ({
    id: s.id,
    slug: s.slug,
    title: s.title,
    shortTitle: s.shortTitle,
    ministry: s.ministry,
    benefitHeadline: s.benefitHeadline,
    summary: s.summary,
    description: s.description,
    maxBenefit: s.maxBenefit,
    category: s.category,
    active: s.active,
    documents: safeParseJson<string[]>(s.documents, []),
    questions: safeParseJson<SchemeQuestion[]>(s.questions, []),
    officialUrl: s.officialUrl,
    sortOrder: s.sortOrder,
  }));
}

export async function listGrievances(filters?: {
  status?: string | null;
  category?: string | null;
  search?: string | null;
}): Promise<GrievanceDTO[]> {
  const where: Record<string, unknown> = {};
  if (filters?.status && filters.status !== "ALL") {
    where.status = filters.status;
  }
  if (filters?.category && filters.category !== "ALL") {
    where.category = filters.category;
  }

  const rows = await prisma.grievance.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  const q = filters?.search?.trim().toLowerCase();
  const filtered = q
    ? rows.filter(
        (g) =>
          g.ticketCode.toLowerCase().includes(q) ||
          g.vendorName.toLowerCase().includes(q) ||
          (g.vendorCode ?? "").toLowerCase().includes(q) ||
          g.category.toLowerCase().includes(q) ||
          g.zone.toLowerCase().includes(q) ||
          g.description.toLowerCase().includes(q)
      )
    : rows;

  return filtered.map(serializeGrievance);
}

export { serializeVendor, serializeGrievance };
