"use client";

import { cn } from "@/lib/utils";
import { type VehicleStatus } from "@/generated/prisma/enums";

const statusConfig: Record<
  VehicleStatus,
  { label: string; className: string }
> = {
  TRANSIT: {
    label: "En transit",
    className: "bg-blue-50 text-blue-700 border-blue-200",
  },
  PREPARATION: {
    label: "En preparation",
    className: "bg-orange-50 text-orange-700 border-orange-200",
  },
  STOCK: {
    label: "En stock",
    className: "bg-green-50 text-green-700 border-green-200",
  },
  RESERVED: {
    label: "Reserve",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  SOLD: {
    label: "Vendu",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  DELIVERED: {
    label: "Livre",
    className: "bg-gray-50 text-gray-700 border-gray-200",
  },
};

interface StatusBadgeProps {
  status: VehicleStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        config.className
      )}
    >
      {config.label}
    </span>
  );
}
