"use client"

import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import Link from "next/link"
import {
  User,
  Car,
  Calendar,
  Clock,
} from "lucide-react"
import { cn, formatPrice, getInitials } from "@/lib/utils"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DealCard = {
  id: string
  title: string
  value: unknown
  sortOrder: number
  probability: number | null
  expectedCloseDate: Date | null
  createdAt: Date
  client: {
    id: string
    firstName: string | null
    lastName: string | null
    companyName: string | null
  }
  vehicle: {
    id: string
    brand: string
    model: string
  } | null
  advisor: {
    id: string
    firstName: string
    lastName: string
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getClientName(client: DealCard["client"]): string {
  if (client.companyName) return client.companyName
  return [client.firstName, client.lastName].filter(Boolean).join(" ") || "Client inconnu"
}

function getDaysInPipeline(createdAt: Date): number {
  const now = new Date()
  const created = new Date(createdAt)
  const diff = now.getTime() - created.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

function getProbabilityColor(probability: number): string {
  if (probability < 30) return "bg-red-500"
  if (probability < 60) return "bg-amber-500"
  return "bg-green-500"
}

function getProbabilityBgColor(probability: number): string {
  if (probability < 30) return "bg-red-100"
  if (probability < 60) return "bg-amber-100"
  return "bg-green-100"
}

// ---------------------------------------------------------------------------
// DealCard component
// ---------------------------------------------------------------------------

interface DealCardProps {
  deal: DealCard
  isDragging?: boolean
}

export function DealCardComponent({ deal, isDragging }: DealCardProps) {
  const days = getDaysInPipeline(deal.createdAt)
  const probability = deal.probability ?? 0
  const clientName = getClientName(deal.client)
  const value = deal.value ? Number(deal.value) : 0

  return (
    <Link
      href={`/admin/crm/pipeline/${deal.id}`}
      className={cn(
        "block rounded-lg border border-admin-border bg-white p-3 shadow-sm transition-all",
        "hover:shadow-md hover:border-admin-primary/30",
        isDragging && "opacity-50 ring-2 ring-admin-primary shadow-lg"
      )}
    >
      {/* Title */}
      <p className="text-sm font-semibold text-admin-text-primary truncate">
        {deal.title}
      </p>

      {/* Client */}
      <div className="flex items-center gap-1.5 mt-1.5">
        <User className="h-3 w-3 text-admin-text-muted flex-shrink-0" />
        <p className="text-xs text-admin-text-secondary truncate">
          {clientName}
        </p>
      </div>

      {/* Vehicle */}
      {deal.vehicle && (
        <div className="flex items-center gap-1.5 mt-1">
          <Car className="h-3 w-3 text-admin-text-muted flex-shrink-0" />
          <p className="text-xs text-admin-text-secondary truncate">
            {deal.vehicle.brand} {deal.vehicle.model}
          </p>
        </div>
      )}

      {/* Value */}
      {value > 0 && (
        <p className="text-sm font-semibold text-admin-text-primary mt-2">
          {formatPrice(value)}
        </p>
      )}

      {/* Probability bar */}
      <div className="mt-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-admin-text-muted">
            Probabilite
          </span>
          <span className="text-[10px] font-medium text-admin-text-secondary">
            {probability}%
          </span>
        </div>
        <div
          className={cn(
            "h-1.5 w-full rounded-full",
            getProbabilityBgColor(probability)
          )}
        >
          <div
            className={cn(
              "h-1.5 rounded-full transition-all",
              getProbabilityColor(probability)
            )}
            style={{ width: `${probability}%` }}
          />
        </div>
      </div>

      {/* Footer: days + advisor */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-admin-border/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-admin-text-muted" />
            <span className="text-[10px] text-admin-text-muted">
              {days}j
            </span>
          </div>
          {deal.expectedCloseDate && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3 text-admin-text-muted" />
              <span className="text-[10px] text-admin-text-muted">
                {new Date(deal.expectedCloseDate).toLocaleDateString("fr-CH", {
                  day: "2-digit",
                  month: "short",
                })}
              </span>
            </div>
          )}
        </div>

        {/* Advisor initials */}
        <div
          className="flex h-6 w-6 items-center justify-center rounded-full bg-admin-primary/10 text-[10px] font-medium text-admin-primary"
          title={`${deal.advisor.firstName} ${deal.advisor.lastName}`}
        >
          {getInitials(deal.advisor.firstName, deal.advisor.lastName)}
        </div>
      </div>
    </Link>
  )
}

// ---------------------------------------------------------------------------
// SortableDealCard wrapper
// ---------------------------------------------------------------------------

interface SortableDealCardProps {
  deal: DealCard
}

export function SortableDealCard({ deal }: SortableDealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: deal.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      <DealCardComponent deal={deal} isDragging={isDragging} />
    </div>
  )
}
