export const VENDOR_CATEGORIES = [
  "Street Food",
  "Vegetables",
  "Flowers",
  "Tea & Snacks",
  "Handicrafts",
  "Repairs",
] as const;

export const BENGALURU_ZONES = [
  "Jayanagar",
  "Banashankari",
  "KR Market",
  "Malleswaram",
  "Indiranagar",
] as const;

export const GRIEVANCE_CATEGORIES = [
  "Eviction/Harassment",
  "Water/Power",
  "Licensing Delay",
  "Bribe Report",
] as const;

export const VENDOR_STATUSES = ["PENDING", "VERIFIED", "REJECTED"] as const;
export const GRIEVANCE_STATUSES = ["OPEN", "IN_REVIEW", "RESOLVED"] as const;

export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];
export type BengaluruZone = (typeof BENGALURU_ZONES)[number];
export type GrievanceCategory = (typeof GRIEVANCE_CATEGORIES)[number];
export type VendorStatus = (typeof VENDOR_STATUSES)[number];
export type GrievanceStatus = (typeof GRIEVANCE_STATUSES)[number];

export interface VendorDTO {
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
  issuedAt: string;
  updatedAt: string;
}

export interface SchemeQuestion {
  id: string;
  text: string;
  requiredAnswer: boolean;
  explanation: string;
}

export interface SchemeDTO {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  ministry: string;
  benefitHeadline: string;
  summary: string;
  description: string;
  maxBenefit: string;
  category: string;
  active: boolean;
  documents: string[];
  questions: SchemeQuestion[];
  officialUrl: string | null;
  sortOrder: number;
}

export interface GrievanceDTO {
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
  createdAt: string;
  updatedAt: string;
}

export interface StatsDTO {
  totalVendors: number;
  verifiedVendors: number;
  pendingVendors: number;
  rejectedVendors: number;
  activeSchemes: number;
  totalGrievances: number;
  openGrievances: number;
  inReviewGrievances: number;
  resolvedGrievances: number;
  zoneCounts: Record<string, number>;
  categoryCounts: Record<string, number>;
}

export function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return `+91 ••••• ${digits.slice(-4)}`;
}

export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

export const ZONE_METADATA: Record<
  string,
  { ward: string; landmark: string; peakHours: string }
> = {
  Jayanagar: {
    ward: "Ward 168 · South Zone",
    landmark: "4th Block BDA Complex",
    peakHours: "07:00 – 11:30 AM",
  },
  Banashankari: {
    ward: "Ward 164 · South Zone",
    landmark: "Stage 2 Bus Terminal",
    peakHours: "04:30 – 09:30 PM",
  },
  "KR Market": {
    ward: "Ward 139 · West Zone",
    landmark: "Wholesale North Gate",
    peakHours: "05:00 – 12:30 PM",
  },
  Malleswaram: {
    ward: "Ward 45 · West Zone",
    landmark: "8th Cross Sampige Rd",
    peakHours: "06:00 – 08:30 PM",
  },
  Indiranagar: {
    ward: "Ward 80 · East Zone",
    landmark: "100 Ft Rd / CMH Metro",
    peakHours: "08:00 – 07:30 PM",
  },
};
