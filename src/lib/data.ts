import { getPrisma } from "./prisma";
import {
  type GrievanceDTO,
  type SchemeDTO,
  type SchemeQuestion,
  type StatsDTO,
  type VendorDTO,
} from "./constants";
import {
  computeStatsFromLists,
  fallbackCreateGrievance,
  fallbackCreateVendor,
  fallbackDeleteVendor,
  fallbackFindGrievance,
  fallbackFindVendor,
  fallbackGetStats,
  fallbackListGrievances,
  fallbackListSchemes,
  fallbackListVendors,
  fallbackUpdateGrievance,
  fallbackUpdateVendor,
  filterGrievancesList,
  filterVendorsList,
  nextTicketCode,
  nextVendorCode,
} from "./fallbackStore";

function serializeVendor(v: {
  id: string;
  vendorCode: string;
  fullName: string;
  phone: string;
  phoneVerified: boolean;
  aadhaarLast4: string;
  stallName: string;
  category: string;
  zone: string;
  landmark: string | null;
  operatingHours: string;
  yearsActive: number;
  status: string;
  rejectionReason: string | null;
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
  const client = getPrisma();
  if (!client) {
    return fallbackGetStats();
  }
  try {
    const [vendors, activeSchemes, grievances] = await Promise.all([
      client.vendor.findMany({
        select: { status: true, zone: true, category: true },
      }),
      client.scheme.count({ where: { active: true } }),
      client.grievance.findMany({
        select: { status: true },
      }),
    ]);

    return computeStatsFromLists(
      vendors.map((v) => ({
        id: "",
        vendorCode: "",
        fullName: "",
        phone: "",
        phoneVerified: false,
        aadhaarLast4: "",
        stallName: "",
        category: v.category,
        zone: v.zone,
        landmark: null,
        operatingHours: "",
        yearsActive: 0,
        status: v.status,
        rejectionReason: null,
        svanidhiEligible: true,
        fssaiRegistered: false,
        issuedAt: "",
        updatedAt: "",
      })),
      activeSchemes,
      grievances.map((g) => ({
        id: "",
        ticketCode: "",
        vendorName: "",
        vendorCode: null,
        vendorId: null,
        zone: "",
        category: "",
        description: "",
        status: g.status,
        resolutionNote: null,
        createdAt: "",
        updatedAt: "",
      }))
    );
  } catch (err) {
    console.warn("getStats fallback to in-memory seed data:", err);
    return fallbackGetStats();
  }
}

export async function listVendors(filters?: {
  search?: string | null;
  category?: string | null;
  zone?: string | null;
  status?: string | null;
}): Promise<VendorDTO[]> {
  const client = getPrisma();
  if (!client) {
    return fallbackListVendors(filters);
  }
  try {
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

    const rows = await client.vendor.findMany({
      where,
      orderBy: [{ issuedAt: "desc" }],
    });
    return filterVendorsList(rows.map(serializeVendor), filters);
  } catch (err) {
    console.warn("listVendors fallback to in-memory seed data:", err);
    return fallbackListVendors(filters);
  }
}

export async function findVendorSafe(
  idOrCode: string
): Promise<VendorDTO | null> {
  const client = getPrisma();
  if (!client) {
    return fallbackFindVendor(idOrCode);
  }
  try {
    const row = await client.vendor.findFirst({
      where: {
        OR: [{ id: idOrCode }, { vendorCode: idOrCode }],
      },
    });
    return row ? serializeVendor(row) : fallbackFindVendor(idOrCode);
  } catch (err) {
    console.warn("findVendorSafe fallback:", err);
    return fallbackFindVendor(idOrCode);
  }
}

export async function createVendorSafe(input: {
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
}): Promise<{ vendor: VendorDTO; source: "db" | "fallback" }> {
  const client = getPrisma();
  if (!client) {
    return { vendor: fallbackCreateVendor(input), source: "fallback" };
  }
  try {
    const existing = await client.vendor.findMany({
      select: { vendorCode: true },
    });
    const vendorCode = nextVendorCode(existing);
    const created = await client.vendor.create({
      data: {
        vendorCode,
        fullName: input.fullName,
        phone: input.phone,
        phoneVerified: Boolean(input.phoneVerified),
        aadhaarLast4: input.aadhaarLast4,
        stallName: input.stallName,
        category: input.category,
        zone: input.zone,
        landmark: input.landmark ? input.landmark : null,
        operatingHours: input.operatingHours,
        yearsActive: input.yearsActive ?? 1,
        fssaiRegistered: input.fssaiRegistered ?? false,
        status: "PENDING",
        rejectionReason: null,
        svanidhiEligible: true,
      },
    });
    return { vendor: serializeVendor(created), source: "db" };
  } catch (err) {
    console.warn("createVendorSafe fallback:", err);
    return { vendor: fallbackCreateVendor(input), source: "fallback" };
  }
}

export async function updateVendorSafe(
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
): Promise<{ vendor: VendorDTO | null; source: "db" | "fallback" }> {
  const normalizedPatch = { ...patch };
  if (
    normalizedPatch.status === "VERIFIED" ||
    normalizedPatch.status === "PENDING"
  ) {
    normalizedPatch.rejectionReason = null;
  }

  const client = getPrisma();
  if (!client) {
    return {
      vendor: fallbackUpdateVendor(idOrCode, normalizedPatch),
      source: "fallback",
    };
  }
  try {
    const existing = await client.vendor.findFirst({
      where: {
        OR: [{ id: idOrCode }, { vendorCode: idOrCode }],
      },
    });
    if (!existing) {
      return {
        vendor: fallbackUpdateVendor(idOrCode, normalizedPatch),
        source: "fallback",
      };
    }
    const updated = await client.vendor.update({
      where: { id: existing.id },
      data: normalizedPatch,
    });
    return { vendor: serializeVendor(updated), source: "db" };
  } catch (err) {
    console.warn("updateVendorSafe fallback:", err);
    return {
      vendor: fallbackUpdateVendor(idOrCode, normalizedPatch),
      source: "fallback",
    };
  }
}

export async function deleteVendorSafe(
  idOrCode: string
): Promise<{ deletedId: string | null; source: "db" | "fallback" }> {
  const client = getPrisma();
  if (!client) {
    return { deletedId: fallbackDeleteVendor(idOrCode), source: "fallback" };
  }
  try {
    const existing = await client.vendor.findFirst({
      where: {
        OR: [{ id: idOrCode }, { vendorCode: idOrCode }],
      },
    });
    if (!existing) {
      return { deletedId: fallbackDeleteVendor(idOrCode), source: "fallback" };
    }
    await client.vendor.delete({ where: { id: existing.id } });
    return { deletedId: existing.id, source: "db" };
  } catch (err) {
    console.warn("deleteVendorSafe fallback:", err);
    return { deletedId: fallbackDeleteVendor(idOrCode), source: "fallback" };
  }
}

export async function listSchemes(): Promise<SchemeDTO[]> {
  const client = getPrisma();
  if (!client) {
    return fallbackListSchemes();
  }
  try {
    const rows = await client.scheme.findMany({
      where: { active: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) {
      return fallbackListSchemes();
    }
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
  } catch (err) {
    console.warn("listSchemes fallback to in-memory seed data:", err);
    return fallbackListSchemes();
  }
}

export async function listGrievances(filters?: {
  status?: string | null;
  category?: string | null;
  search?: string | null;
}): Promise<GrievanceDTO[]> {
  const client = getPrisma();
  if (!client) {
    return fallbackListGrievances(filters);
  }
  try {
    const where: Record<string, unknown> = {};
    if (filters?.status && filters.status !== "ALL") {
      where.status = filters.status;
    }
    if (filters?.category && filters.category !== "ALL") {
      where.category = filters.category;
    }

    const rows = await client.grievance.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    return filterGrievancesList(rows.map(serializeGrievance), filters);
  } catch (err) {
    console.warn("listGrievances fallback to in-memory seed data:", err);
    return fallbackListGrievances(filters);
  }
}

export async function findGrievanceSafe(
  idOrCode: string
): Promise<GrievanceDTO | null> {
  const client = getPrisma();
  if (!client) {
    return fallbackFindGrievance(idOrCode);
  }
  try {
    const row = await client.grievance.findFirst({
      where: {
        OR: [{ id: idOrCode }, { ticketCode: idOrCode.toUpperCase() }],
      },
    });
    return row ? serializeGrievance(row) : fallbackFindGrievance(idOrCode);
  } catch (err) {
    console.warn("findGrievanceSafe fallback:", err);
    return fallbackFindGrievance(idOrCode);
  }
}

export async function createGrievanceSafe(input: {
  vendorName: string;
  vendorCode?: string | null;
  zone: string;
  category: string;
  description: string;
}): Promise<{ grievance: GrievanceDTO; source: "db" | "fallback" }> {
  const client = getPrisma();
  if (!client) {
    return { grievance: fallbackCreateGrievance(input), source: "fallback" };
  }
  try {
    const existing = await client.grievance.findMany({
      select: { ticketCode: true },
    });
    const ticketCode = nextTicketCode(existing);
    let matchedVendorId: string | null = null;
    const normalizedCode = input.vendorCode?.trim().toUpperCase() || null;

    if (normalizedCode) {
      const found = await client.vendor.findUnique({
        where: { vendorCode: normalizedCode },
        select: { id: true },
      });
      matchedVendorId = found?.id ?? null;
    }

    const created = await client.grievance.create({
      data: {
        ticketCode,
        vendorName: input.vendorName,
        vendorCode: normalizedCode,
        vendorId: matchedVendorId,
        zone: input.zone,
        category: input.category,
        description: input.description,
        status: "OPEN",
      },
    });
    return { grievance: serializeGrievance(created), source: "db" };
  } catch (err) {
    console.warn("createGrievanceSafe fallback:", err);
    return { grievance: fallbackCreateGrievance(input), source: "fallback" };
  }
}

export async function updateGrievanceSafe(
  idOrCode: string,
  patch: Partial<Pick<GrievanceDTO, "status" | "resolutionNote">>
): Promise<{ grievance: GrievanceDTO | null; source: "db" | "fallback" }> {
  const client = getPrisma();
  if (!client) {
    return {
      grievance: fallbackUpdateGrievance(idOrCode, patch),
      source: "fallback",
    };
  }
  try {
    const existing = await client.grievance.findFirst({
      where: {
        OR: [{ id: idOrCode }, { ticketCode: idOrCode.toUpperCase() }],
      },
    });
    if (!existing) {
      return {
        grievance: fallbackUpdateGrievance(idOrCode, patch),
        source: "fallback",
      };
    }
    const updated = await client.grievance.update({
      where: { id: existing.id },
      data: patch,
    });
    return { grievance: serializeGrievance(updated), source: "db" };
  } catch (err) {
    console.warn("updateGrievanceSafe fallback:", err);
    return {
      grievance: fallbackUpdateGrievance(idOrCode, patch),
      source: "fallback",
    };
  }
}

export { serializeVendor, serializeGrievance };
