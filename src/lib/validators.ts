import { z } from "zod";
import {
  BENGALURU_ZONES,
  GRIEVANCE_CATEGORIES,
  GRIEVANCE_STATUSES,
  VENDOR_CATEGORIES,
  VENDOR_STATUSES,
} from "./constants";

export const createVendorSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  phoneVerified: z.boolean().optional().default(false),
  aadhaarLast4: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Enter exactly the last 4 digits of Aadhaar"),
  stallName: z
    .string()
    .trim()
    .min(2, "Stall name must be at least 2 characters")
    .max(80, "Stall name is too long"),
  category: z.enum(VENDOR_CATEGORIES),
  zone: z.enum(BENGALURU_ZONES),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  operatingHours: z
    .string()
    .trim()
    .min(4, "Provide operating hours")
    .max(60, "Operating hours text is too long"),
  yearsActive: z.coerce.number().int().min(0).max(60).optional().default(1),
  fssaiRegistered: z.boolean().optional().default(false),
});

export const updateVendorSchema = z
  .object({
    status: z.enum(VENDOR_STATUSES).optional(),
    rejectionReason: z.string().trim().max(300).optional().nullable(),
    phoneVerified: z.boolean().optional(),
    svanidhiEligible: z.boolean().optional(),
    fssaiRegistered: z.boolean().optional(),
    stallName: z.string().trim().min(2).max(80).optional(),
    operatingHours: z.string().trim().min(4).max(60).optional(),
    landmark: z.string().trim().max(120).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  })
  .refine(
    (data) => {
      if (data.status === "REJECTED") {
        return typeof data.rejectionReason === "string" && data.rejectionReason.trim().length >= 5;
      }
      return true;
    },
    {
      message: "Please provide a rejection reason (at least 5 characters)",
      path: ["rejectionReason"],
    }
  );

export const sendOtpSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});

export const verifyOtpSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit OTP code"),
});

export const createGrievanceSchema = z.object({
  vendorName: z
    .string()
    .trim()
    .min(2, "Vendor name must be at least 2 characters")
    .max(80, "Vendor name is too long"),
  vendorCode: z.string().trim().max(30).optional().or(z.literal("")),
  zone: z.enum(BENGALURU_ZONES),
  category: z.enum(GRIEVANCE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(12, "Please describe the issue in at least 12 characters")
    .max(1000, "Description must be under 1000 characters"),
});

export const updateGrievanceSchema = z
  .object({
    status: z.enum(GRIEVANCE_STATUSES).optional(),
    resolutionNote: z.string().trim().max(500).optional().nullable(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide status or resolutionNote to update",
  });
