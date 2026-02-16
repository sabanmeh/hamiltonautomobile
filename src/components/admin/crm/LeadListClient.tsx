"use client"

import { useCallback, useState, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import Link from "next/link"
import { type ColumnDef } from "@tanstack/react-table"
import {
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  UserCheck,
  UserPlus,
  X,
  Users,
  Search,
} from "lucide-react"
import { toast } from "sonner"

import { cn, formatDate } from "@/lib/utils"
import { type LeadSource, type LeadScore, type LeadStatus } from "@/generated/prisma/enums"
import { deleteLead, convertLeadToClient, assignLead } from "@/lib/actions/crm"

import { DataTable } from "@/components/admin/shared/DataTable"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { EmptyState } from "@/components/admin/shared/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type LeadListItem = Record<string, unknown> & {
  id: string
  source: LeadSource
  firstName: string
  lastName: string
  email: string
  phone: string | null
  score: LeadScore
  status: LeadStatus
  createdAt: Date | string
  client: { id: string; firstName: string | null; lastName: string | null } | null
  vehicleOfInterest: { id: string; brand: string; model: string; year: number } | null
  assignedTo: { id: string; firstName: string; lastName: string } | null
}

interface LeadListClientProps {
  leads: LeadListItem[]
  total: number
  page: number
  perPage: number
  totalPages: number
  advisors: { id: string; firstName: string; lastName: string }[]
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SOURCE_LABELS: Record<LeadSource, string> = {
  WEBSITE: "Site web",
  PHONE: "Telephone",
  WALKIN: "Sur place",
  REFERRAL: "Recommandation",
  AUTOSCOUT: "AutoScout",
  OTHER: "Autre",
}

const SOURCE_COLORS: Record<LeadSource, string> = {
  WEBSITE: "bg-blue-50 text-blue-700 border-blue-200",
  PHONE: "bg-green-50 text-green-700 border-green-200",
  WALKIN: "bg-purple-50 text-purple-700 border-purple-200",
  REFERRAL: "bg-amber-50 text-amber-700 border-amber-200",
  AUTOSCOUT: "bg-cyan-50 text-cyan-700 border-cyan-200",
  OTHER: "bg-gray-50 text-gray-700 border-gray-200",
}

const SCORE_LABELS: Record<LeadScore, string> = {
  HOT: "Chaud",
  WARM: "Tiede",
  COLD: "Froid",
}

const SCORE_COLORS: Record<LeadScore, string> = {
  HOT: "bg-red-50 text-red-700 border-red-200",
  WARM: "bg-amber-50 text-amber-700 border-amber-200",
  COLD: "bg-blue-50 text-blue-700 border-blue-200",
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "Nouveau",
  CONTACTED: "Contacte",
  QUALIFIED: "Qualifie",
  CONVERTED: "Converti",
  LOST: "Perdu",
}

const STATUS_COLORS: Record<LeadStatus, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-cyan-50 text-cyan-700 border-cyan-200",
  QUALIFIED: "bg-green-50 text-green-700 border-green-200",
  CONVERTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  LOST: "bg-red-50 text-red-700 border-red-200",
}

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "Nouveau" },
  { value: "CONTACTED", label: "Contacte" },
  { value: "QUALIFIED", label: "Qualifie" },
  { value: "CONVERTED", label: "Converti" },
  { value: "LOST", label: "Perdu" },
]

const SCORE_OPTIONS: { value: LeadScore; label: string }[] = [
  { value: "HOT", label: "Chaud" },
  { value: "WARM", label: "Tiede" },
  { value: "COLD", label: "Froid" },
]

const SOURCE_OPTIONS: { value: LeadSource; label: string }[] = [
  { value: "WEBSITE", label: "Site web" },
  { value: "PHONE", label: "Telephone" },
  { value: "WALKIN", label: "Sur place" },
  { value: "REFERRAL", label: "Recommandation" },
  { value: "AUTOSCOUT", label: "AutoScout" },
  { value: "OTHER", label: "Autre" },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LeadListClient({
  leads,
  total,
  page,
  perPage,
  totalPages,
  advisors,
}: LeadListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [leadToDelete, setLeadToDelete] = useState<LeadListItem | null>(null)
  const [convertDialogOpen, setConvertDialogOpen] = useState(false)
  const [leadToConvert, setLeadToConvert] = useState<LeadListItem | null>(null)
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [leadToAssign, setLeadToAssign] = useState<LeadListItem | null>(null)
  const [selectedAdvisorId, setSelectedAdvisorId] = useState<string>("")

  // ---------------------------------------------------------------------------
  // URL param helpers
  // ---------------------------------------------------------------------------

  const createQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          params.delete(key)
        } else {
          params.set(key, value)
        }
      }

      return params.toString()
    },
    [searchParams]
  )

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      if (!("page" in updates)) {
        updates.page = null
      }

      const qs = createQueryString(updates)
      startTransition(() => {
        router.push(`${pathname}${qs ? `?${qs}` : ""}`)
      })
    },
    [createQueryString, pathname, router]
  )

  // Current filter values from URL
  const currentSearch = searchParams.get("search") ?? ""
  const currentStatus = searchParams.get("status") ?? ""
  const currentScore = searchParams.get("score") ?? ""
  const currentSource = searchParams.get("source") ?? ""
  const currentAssignedToId = searchParams.get("assignedToId") ?? ""

  const hasActiveFilters =
    currentSearch || currentStatus || currentScore || currentSource || currentAssignedToId

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!leadToDelete) return

    const result = await deleteLead(leadToDelete.id)
    if (result.success) {
      toast.success("Lead supprime avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setLeadToDelete(null)
  }

  const handleConvert = async () => {
    if (!leadToConvert) return

    const result = await convertLeadToClient(leadToConvert.id)
    if (result.success) {
      toast.success("Lead converti en client avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setLeadToConvert(null)
  }

  const handleAssign = async () => {
    if (!leadToAssign || !selectedAdvisorId) return

    const result = await assignLead(leadToAssign.id, selectedAdvisorId)
    if (result.success) {
      toast.success("Lead assigne avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setLeadToAssign(null)
    setSelectedAdvisorId("")
    setAssignDialogOpen(false)
  }

  // ---------------------------------------------------------------------------
  // Column definitions
  // ---------------------------------------------------------------------------

  const columns: ColumnDef<LeadListItem, unknown>[] = [
    {
      accessorKey: "lastName",
      header: "Nom",
      cell: ({ row }) => {
        const lead = row.original
        return (
          <Link
            href={`/admin/crm/leads/${lead.id}`}
            className="font-medium text-admin-text-primary hover:text-admin-primary hover:underline"
          >
            {lead.firstName} {lead.lastName}
          </Link>
        )
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-admin-text-secondary">{row.original.email}</span>
      ),
    },
    {
      accessorKey: "source",
      header: "Source",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            SOURCE_COLORS[row.original.source]
          )}
        >
          {SOURCE_LABELS[row.original.source]}
        </span>
      ),
    },
    {
      accessorKey: "score",
      header: "Score",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            SCORE_COLORS[row.original.score]
          )}
        >
          {SCORE_LABELS[row.original.score]}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => (
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            STATUS_COLORS[row.original.status]
          )}
        >
          {STATUS_LABELS[row.original.status]}
        </span>
      ),
    },
    {
      id: "vehicle",
      header: "Vehicule",
      cell: ({ row }) => {
        const vehicle = row.original.vehicleOfInterest
        if (!vehicle) {
          return <span className="text-admin-text-secondary">&mdash;</span>
        }
        return (
          <span className="text-sm">
            {vehicle.brand} {vehicle.model}
          </span>
        )
      },
      enableSorting: false,
    },
    {
      id: "advisor",
      header: "Conseiller",
      cell: ({ row }) => {
        const advisor = row.original.assignedTo
        if (!advisor) {
          return (
            <span className="text-admin-text-secondary text-sm">
              Non assigne
            </span>
          )
        }
        return (
          <span className="text-sm">
            {advisor.firstName} {advisor.lastName}
          </span>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: "createdAt",
      header: "Date",
      cell: ({ row }) => (
        <span className="text-sm text-admin-text-secondary">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const lead = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/admin/crm/leads/${lead.id}`}>
                  <Eye className="h-4 w-4" />
                  Voir
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/admin/crm/leads/${lead.id}`}>
                  <Pencil className="h-4 w-4" />
                  Modifier
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setLeadToAssign(lead)
                  setSelectedAdvisorId(lead.assignedTo?.id ?? "")
                  setAssignDialogOpen(true)
                }}
              >
                <UserPlus className="h-4 w-4" />
                Assigner
              </DropdownMenuItem>
              {lead.status !== "CONVERTED" && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      setLeadToConvert(lead)
                      setConvertDialogOpen(true)
                    }}
                  >
                    <UserCheck className="h-4 w-4" />
                    Convertir en client
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => {
                  setLeadToDelete(lead)
                  setDeleteDialogOpen(true)
                }}
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
      enableSorting: false,
    },
  ]

  // ---------------------------------------------------------------------------
  // Toolbar
  // ---------------------------------------------------------------------------

  const toolbar = (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Rechercher un lead..."
            value={currentSearch}
            onChange={(e) => updateParams({ search: e.target.value || null })}
            className="pl-9"
          />
        </div>

        {/* Status filter */}
        <Select
          value={currentStatus || "all"}
          onValueChange={(value) =>
            updateParams({ status: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[160px]">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {STATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Score filter */}
        <Select
          value={currentScore || "all"}
          onValueChange={(value) =>
            updateParams({ score: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[120px] sm:w-[140px]">
            <SelectValue placeholder="Score" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les scores</SelectItem>
            {SCORE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Source filter */}
        <Select
          value={currentSource || "all"}
          onValueChange={(value) =>
            updateParams({ source: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[160px]">
            <SelectValue placeholder="Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les sources</SelectItem>
            {SOURCE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Advisor filter */}
        <Select
          value={currentAssignedToId || "all"}
          onValueChange={(value) =>
            updateParams({ assignedToId: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[180px]">
            <SelectValue placeholder="Conseiller" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les conseillers</SelectItem>
            {advisors.map((advisor) => (
              <SelectItem key={advisor.id} value={advisor.id}>
                {advisor.firstName} {advisor.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Reset filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() =>
              updateParams({
                search: null,
                status: null,
                score: null,
                source: null,
                assignedToId: null,
              })
            }
          >
            <X className="h-4 w-4" />
            Reinitialiser
          </Button>
        )}
      </div>

      {/* Total count */}
      <p className="text-sm text-admin-text-secondary">
        {total} lead{total !== 1 ? "s" : ""}
      </p>
    </div>
  )

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  if (leads.length === 0 && !hasActiveFilters) {
    return (
      <div>
        {toolbar}
        <EmptyState
          icon={Users}
          title="Aucun lead"
          description="Commencez par ajouter votre premier lead."
          action={
            <Button asChild>
              <Link href="/admin/crm/leads/nouveau">Ajouter un lead</Link>
            </Button>
          }
        />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div>
      <DataTable
        columns={columns}
        data={leads}
        isLoading={isPending}
        page={page}
        totalPages={totalPages}
        total={total}
        perPage={perPage}
        onPageChange={(newPage) =>
          updateParams({ page: String(newPage) })
        }
        onPerPageChange={(newPerPage) =>
          updateParams({ perPage: String(newPerPage), page: null })
        }
        toolbarActions={toolbar}
      />

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le lead"
        description={
          leadToDelete
            ? `Etes-vous sur de vouloir supprimer le lead ${leadToDelete.firstName} ${leadToDelete.lastName} ? Cette action est irreversible.`
            : ""
        }
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />

      {/* Convert confirmation dialog */}
      <ConfirmDialog
        open={convertDialogOpen}
        onOpenChange={setConvertDialogOpen}
        title="Convertir en client"
        description={
          leadToConvert
            ? `Etes-vous sur de vouloir convertir le lead ${leadToConvert.firstName} ${leadToConvert.lastName} en client ? Un nouveau profil client sera cree.`
            : ""
        }
        onConfirm={handleConvert}
        confirmText="Convertir"
        cancelText="Annuler"
      />

      {/* Assign dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assigner un conseiller</DialogTitle>
            <DialogDescription>
              {leadToAssign
                ? `Choisissez un conseiller pour le lead ${leadToAssign.firstName} ${leadToAssign.lastName}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select
              value={selectedAdvisorId}
              onValueChange={setSelectedAdvisorId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selectionner un conseiller" />
              </SelectTrigger>
              <SelectContent>
                {advisors.map((advisor) => (
                  <SelectItem key={advisor.id} value={advisor.id}>
                    {advisor.firstName} {advisor.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAssignDialogOpen(false)}
            >
              Annuler
            </Button>
            <Button
              onClick={handleAssign}
              disabled={!selectedAdvisorId}
            >
              Assigner
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
