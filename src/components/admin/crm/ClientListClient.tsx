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
  X,
  Users,
  Search,
} from "lucide-react"
import { toast } from "sonner"

import { formatDate } from "@/lib/utils"
import { SWISS_CANTONS } from "@/lib/constants"
import { deleteClient } from "@/lib/actions/crm"

import { DataTable } from "@/components/admin/shared/DataTable"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { EmptyState } from "@/components/admin/shared/EmptyState"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

export type ClientListItem = {
  id: string
  type: "INDIVIDUAL" | "COMPANY"
  firstName: string | null
  lastName: string | null
  companyName: string | null
  email: string | null
  phone: string | null
  city: string | null
  canton: string | null
  createdAt: Date | string
  _count: {
    leads: number
    deals: number
    documents: number
  }
}

interface ClientListClientProps {
  clients: ClientListItem[]
  total: number
  page: number
  perPage: number
  totalPages: number
  cantons: string[]
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TYPE_LABELS: Record<string, string> = {
  INDIVIDUAL: "Particulier",
  COMPANY: "Entreprise",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ClientListClient({
  clients,
  total,
  page,
  perPage,
  totalPages,
  cantons,
}: ClientListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Delete confirm dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<ClientListItem | null>(
    null
  )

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
      // Reset to page 1 when filters change (unless we're changing the page itself)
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
  const currentType = searchParams.get("type") ?? ""
  const currentCanton = searchParams.get("canton") ?? ""

  const hasActiveFilters = currentSearch || currentType || currentCanton

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!clientToDelete) return

    const result = await deleteClient(clientToDelete.id)
    if (result.success) {
      toast.success("Client supprime avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setClientToDelete(null)
  }

  // ---------------------------------------------------------------------------
  // Helper: get display name
  // ---------------------------------------------------------------------------

  function getClientDisplayName(client: ClientListItem): string {
    if (client.type === "COMPANY" && client.companyName) {
      return client.companyName
    }
    return [client.firstName, client.lastName].filter(Boolean).join(" ") || "—"
  }

  // ---------------------------------------------------------------------------
  // Column definitions
  // ---------------------------------------------------------------------------

  const columns: ColumnDef<ClientListItem, unknown>[] = [
    {
      accessorKey: "lastName",
      header: "Nom",
      cell: ({ row }) => {
        const client = row.original
        return (
          <Link
            href={`/admin/crm/clients/${client.id}`}
            className="font-medium text-admin-text-primary hover:text-admin-primary transition-colors"
          >
            {getClientDisplayName(client)}
          </Link>
        )
      },
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.original.type
        return (
          <Badge
            variant="secondary"
            className={
              type === "COMPANY"
                ? "bg-purple-50 text-purple-700 border-purple-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }
          >
            {TYPE_LABELS[type] ?? type}
          </Badge>
        )
      },
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <span className="text-sm text-admin-text-secondary">
          {row.original.email || "—"}
        </span>
      ),
    },
    {
      accessorKey: "phone",
      header: "Telephone",
      cell: ({ row }) => (
        <span className="text-sm text-admin-text-secondary">
          {row.original.phone || "—"}
        </span>
      ),
    },
    {
      accessorKey: "city",
      header: "Ville",
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.city || "—"}
        </span>
      ),
      meta: { className: "hidden md:table-cell" },
    },
    {
      accessorKey: "canton",
      header: "Canton",
      cell: ({ row }) => (
        <span className="text-sm">
          {row.original.canton || "—"}
        </span>
      ),
      meta: { className: "hidden md:table-cell" },
    },
    {
      id: "leads",
      header: "Leads",
      cell: ({ row }) => (
        <span className="text-sm font-medium tabular-nums">
          {row.original._count.leads}
        </span>
      ),
      enableSorting: false,
    },
    {
      id: "deals",
      header: "Affaires",
      cell: ({ row }) => (
        <span className="text-sm font-medium tabular-nums">
          {row.original._count.deals}
        </span>
      ),
      enableSorting: false,
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const client = row.original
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
                <Link href={`/admin/crm/clients/${client.id}`}>
                  <Eye className="h-4 w-4" />
                  Voir
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/admin/crm/clients/${client.id}?tab=edit`}>
                  <Pencil className="h-4 w-4" />
                  Modifier
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => {
                  setClientToDelete(client)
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
            placeholder="Rechercher un client..."
            value={currentSearch}
            onChange={(e) => updateParams({ search: e.target.value || null })}
            className="pl-9"
          />
        </div>

        {/* Type filter */}
        <Select
          value={currentType || "all"}
          onValueChange={(value) =>
            updateParams({ type: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[160px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="INDIVIDUAL">Particulier</SelectItem>
            <SelectItem value="COMPANY">Entreprise</SelectItem>
          </SelectContent>
        </Select>

        {/* Canton filter */}
        <Select
          value={currentCanton || "all"}
          onValueChange={(value) =>
            updateParams({ canton: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[160px]">
            <SelectValue placeholder="Canton" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les cantons</SelectItem>
            {SWISS_CANTONS.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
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
                type: null,
                canton: null,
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
        {total} client{total !== 1 ? "s" : ""}
      </p>
    </div>
  )

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  if (clients.length === 0 && !hasActiveFilters) {
    return (
      <div>
        {toolbar}
        <EmptyState
          icon={Users}
          title="Aucun client"
          description="Commencez par ajouter votre premier client."
          action={
            <Button asChild>
              <Link href="/admin/crm/clients/nouveau">
                Ajouter un client
              </Link>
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
        data={clients}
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
        title="Supprimer le client"
        description={
          clientToDelete
            ? `Etes-vous sur de vouloir supprimer ${getClientDisplayName(clientToDelete)} ? Cette action est irreversible.`
            : ""
        }
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  )
}
