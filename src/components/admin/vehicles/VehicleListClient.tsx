"use client"

import { useCallback, useState, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { type ColumnDef } from "@tanstack/react-table"
import {
  MoreHorizontal,
  Pencil,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  X,
  Car,
  Search,
} from "lucide-react"
import { toast } from "sonner"

import { cn, formatPrice, formatNumber } from "@/lib/utils"
import { VEHICLE_BRANDS } from "@/lib/constants"
import {
  deleteVehicle,
  duplicateVehicle,
  toggleVehiclePublished,
} from "@/lib/actions/vehicles"
import { type VehicleStatus } from "@/generated/prisma/enums"
import type { VehicleListItem } from "@/lib/queries/vehicles"

import { DataTable } from "@/components/admin/shared/DataTable"
import { StatusBadge } from "@/components/admin/shared/StatusBadge"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { EmptyState } from "@/components/admin/shared/EmptyState"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type VehicleCategory = {
  id: string
  name: string
  slug: string
  sortOrder: number
}

interface VehicleListClientProps {
  vehicles: VehicleListItem[]
  total: number
  page: number
  perPage: number
  totalPages: number
  categories: VehicleCategory[]
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const FUEL_TYPE_LABELS: Record<string, string> = {
  PETROL: "Essence",
  DIESEL: "Diesel",
  HYBRID: "Hybride",
  PLUGIN_HYBRID: "Hybride rechargeable",
  ELECTRIC: "Electrique",
  LPG: "GPL",
  CNG: "GNC",
  HYDROGEN: "Hydrogene",
}

const STATUS_OPTIONS: { value: VehicleStatus; label: string }[] = [
  { value: "TRANSIT", label: "En transit" },
  { value: "PREPARATION", label: "En preparation" },
  { value: "STOCK", label: "En stock" },
  { value: "RESERVED", label: "Reserve" },
  { value: "SOLD", label: "Vendu" },
  { value: "DELIVERED", label: "Livre" },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function VehicleListClient({
  vehicles,
  total,
  page,
  perPage,
  totalPages,
  categories,
}: VehicleListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Delete confirm dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<VehicleListItem | null>(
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
  const currentBrand = searchParams.get("brand") ?? ""
  const currentCategoryId = searchParams.get("categoryId") ?? ""
  const currentStatus = searchParams.get("status") ?? ""
  const selectedStatuses = currentStatus ? currentStatus.split(",") : []

  const hasActiveFilters =
    currentSearch || currentBrand || currentCategoryId || currentStatus

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!vehicleToDelete) return

    const result = await deleteVehicle(vehicleToDelete.id)
    if (result.success) {
      toast.success("Vehicule supprime avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
    setVehicleToDelete(null)
  }

  const handleDuplicate = async (vehicle: VehicleListItem) => {
    const result = await duplicateVehicle(vehicle.id)
    if (result.success) {
      toast.success("Vehicule duplique avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  const handleTogglePublished = async (vehicle: VehicleListItem) => {
    const result = await toggleVehiclePublished(vehicle.id)
    if (result.success) {
      toast.success(
        vehicle.isPublished
          ? "Vehicule depublie"
          : "Vehicule publie"
      )
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  // ---------------------------------------------------------------------------
  // Status filter toggle
  // ---------------------------------------------------------------------------

  const toggleStatus = (status: string) => {
    const current = new Set(selectedStatuses)
    if (current.has(status)) {
      current.delete(status)
    } else {
      current.add(status)
    }
    const value = Array.from(current).join(",")
    updateParams({ status: value || null })
  }

  // ---------------------------------------------------------------------------
  // Column definitions
  // ---------------------------------------------------------------------------

  const columns: ColumnDef<VehicleListItem, unknown>[] = [
    {
      accessorKey: "photo",
      header: "Photo",
      cell: ({ row }) => {
        const vehicle = row.original
        const photo = vehicle.photos[0]

        if (photo) {
          return (
            <div className="relative h-10 w-[60px] overflow-hidden rounded">
              <Image
                src={photo.thumbnailUrl || photo.url}
                alt={`${vehicle.brand} ${vehicle.model}`}
                fill
                className="object-cover"
                sizes="60px"
              />
            </div>
          )
        }

        return (
          <div className="flex h-10 w-[60px] items-center justify-center rounded bg-gray-100">
            <Car className="h-4 w-4 text-gray-400" />
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: "brand",
      header: "Vehicule",
      cell: ({ row }) => {
        const vehicle = row.original
        return (
          <div>
            <p className="font-medium text-admin-text-primary">
              {vehicle.brand} {vehicle.model} {vehicle.year}
            </p>
            {vehicle.variant && (
              <p className="text-sm text-admin-text-muted">{vehicle.variant}</p>
            )}
          </div>
        )
      },
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: "sellingPrice",
      header: "Prix",
      cell: ({ row }) => {
        const price = row.original.sellingPrice
        if (!price) return <span className="text-admin-text-muted">&mdash;</span>
        return (
          <span className="font-medium">{formatPrice(Number(price))}</span>
        )
      },
    },
    {
      accessorKey: "mileage",
      header: "Km",
      cell: ({ row }) => (
        <span>
          {formatNumber(row.original.mileage)} km
        </span>
      ),
      meta: { className: "hidden md:table-cell" },
    },
    {
      accessorKey: "fuelType",
      header: "Carburant",
      cell: ({ row }) => (
        <span>
          {FUEL_TYPE_LABELS[row.original.fuelType] ?? row.original.fuelType}
        </span>
      ),
      meta: { className: "hidden md:table-cell" },
    },
    {
      accessorKey: "isPublished",
      header: "Publie",
      cell: ({ row }) => (
        <div className="flex items-center">
          <span
            className={cn(
              "inline-block h-2.5 w-2.5 rounded-full",
              row.original.isPublished ? "bg-green-500" : "bg-gray-300"
            )}
          />
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const vehicle = row.original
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
                <Link href={`/admin/vehicules/${vehicle.id}`}>
                  <Pencil className="h-4 w-4" />
                  Modifier
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDuplicate(vehicle)}
              >
                <Copy className="h-4 w-4" />
                Dupliquer
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleTogglePublished(vehicle)}
              >
                {vehicle.isPublished ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    Depublier
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    Publier
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onClick={() => {
                  setVehicleToDelete(vehicle)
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
            placeholder="Rechercher un vehicule..."
            value={currentSearch}
            onChange={(e) => updateParams({ search: e.target.value || null })}
            className="pl-9"
          />
        </div>

        {/* Status filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-9">
              Statut
              {selectedStatuses.length > 0 && (
                <span className="ml-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gray-900 text-[10px] font-medium text-white">
                  {selectedStatuses.length}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-52 p-3" align="start">
            <div className="space-y-2">
              {STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={selectedStatuses.includes(option.value)}
                    onCheckedChange={() => toggleStatus(option.value)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Category filter */}
        <Select
          value={currentCategoryId || "all"}
          onValueChange={(value) =>
            updateParams({ categoryId: value === "all" ? null : value })
          }
        >
          <SelectTrigger className="h-9 w-auto min-w-[140px] sm:w-[180px]">
            <SelectValue placeholder="Categorie" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Brand filter */}
        <div className="relative">
          <Input
            placeholder="Marque"
            value={currentBrand}
            onChange={(e) => updateParams({ brand: e.target.value || null })}
            list="vehicle-brands"
            className="h-9 w-auto min-w-[140px] sm:w-[180px]"
          />
          <datalist id="vehicle-brands">
            {VEHICLE_BRANDS.map((b) => (
              <option key={b} value={b} />
            ))}
          </datalist>
        </div>

        {/* Reset filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() =>
              updateParams({
                search: null,
                brand: null,
                categoryId: null,
                status: null,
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
        {total} vehicule{total !== 1 ? "s" : ""}
      </p>
    </div>
  )

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  if (vehicles.length === 0 && !hasActiveFilters) {
    return (
      <div>
        {toolbar}
        <EmptyState
          icon={Car}
          title="Aucun vehicule"
          description="Commencez par ajouter votre premier vehicule a l'inventaire."
          action={
            <Button asChild>
              <Link href="/admin/vehicules/nouveau">
                Ajouter un vehicule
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
        data={vehicles}
        searchKey="brand"
        searchPlaceholder="Rechercher un vehicule..."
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
        title="Supprimer le vehicule"
        description={
          vehicleToDelete
            ? `Etes-vous sur de vouloir supprimer ${vehicleToDelete.brand} ${vehicleToDelete.model} ${vehicleToDelete.year} ? Cette action est irreversible.`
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
