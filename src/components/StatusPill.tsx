import React from "react";
import { CheckCircle2, Clock3, XCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/constants";

export function VendorStatusPill({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  if (status === "VERIFIED") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#10B981] px-2.5 py-0.5 text-xs font-bold text-white shadow-[1.5px_1.5px_0_#1F1A17]",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Verified
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#FEE2E2] px-2.5 py-0.5 text-xs font-bold text-[#991B1B] shadow-[1.5px_1.5px_0_#1F1A17]",
          className
        )}
      >
        <XCircle className="h-3.5 w-3.5" />
        Rejected
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-2.5 py-0.5 text-xs font-bold text-[#1F1A17] shadow-[1.5px_1.5px_0_#1F1A17]",
        className
      )}
    >
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}

export function GrievanceStatusPill({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  if (status === "RESOLVED") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#10B981] px-3 py-0.5 text-xs font-bold text-white shadow-[1.5px_1.5px_0_#1F1A17]",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        Resolved
      </span>
    );
  }
  if (status === "IN_REVIEW") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#3B82F6] px-3 py-0.5 text-xs font-bold text-white shadow-[1.5px_1.5px_0_#1F1A17]",
          className
        )}
      >
        <Clock3 className="h-3.5 w-3.5" />
        In Review
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border-2 border-[#1F1A17] bg-[#FFB800] px-3 py-0.5 text-xs font-bold text-[#1F1A17] shadow-[1.5px_1.5px_0_#1F1A17]",
        className
      )}
    >
      <AlertCircle className="h-3.5 w-3.5" />
      Open
    </span>
  );
}
