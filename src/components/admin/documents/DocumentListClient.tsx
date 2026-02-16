"use client"

import { useCallback, useState, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import Link from "next/link"
import {
  FileText,
  Image as ImageIcon,
  File,
  Search,
  X,
  Trash2,
  ExternalLink,
  Plus,
  User,
  Car,
  Handshake,
  Calendar,
  HardDrive,
  FolderOpen,
} from "lucide-react"
import { toast } from "sonner"

import { cn, formatDate } from "@/lib/utils"
import { deleteDocument } from "@/lib/actions/documents"

import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { EmptyState } from "@/components/admin/shared/EmptyState"
import { DataTablePagination } from "@/components/admin/shared/DataTablePagination"
import { DocumentUploadDialog } from "@/components/admin/documents/DocumentUploadDialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

interface DocumentItem {
  id: string
  name: string
  description: string | null
  fileUrl: string
  mimeType: string
  sizeBytes: number
  category: { id: string; name: string }
  uploadedBy: { firstName: string; lastName: string }
  client: { id: string; firstName: string; lastName: string } | null
  vehicle: { id: string; brand: string; model: string } | null
  deal: { id: string } | null
  createdAt: string
}

interface DocumentListClientProps {
  documents: DocumentItem[]
  categories: Array<{ id: string; name: string }>
  total: number
  page: number
  perPage: number
  totalPages: number
  currentFilters: Record<string, string | undefined>
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
}

function getFileIcon(mimeType: string) {
  if (mimeType === "application/pdf" || mimeType.endsWith("/pdf")) {
    return FileText
  }
  if (mimeType.startsWith("image/")) {
    return ImageIcon
  }
  return File
}

function getFileIconColor(mimeType: string): string {
  if (mimeType === "application/pdf" || mimeType.endsWith("/pdf")) {
    return "bg-red-50 text-red-600"
  }
  if (mimeType.startsWith("image/")) {
    return "bg-blue-50 text-blue-600"
  }
  return "bg-gray-50 text-gray-600"
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DocumentListClient({
  documents,
  categories,
  total,
  page,
  perPage,
  totalPages,
  currentFilters,
}: DocumentListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Upload dialog state
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)

  // Delete confirm dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [documentToDelete, setDocumentToDelete] =
    useState<DocumentItem | null>(null)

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
  const currentCategoryId = searchParams.get("categoryId") ?? ""

  const hasActiveFilters = currentSearch || currentCategoryId

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    if (!documentToDelete) return

    const result = await deleteDocument(documentToDelete.id)
    if (result.success) {
      toast.success("Document supprime avec succes")
      router.refresh()
    } else {
      toast.error(result.error ?? "Une erreur est survenue")
    }
    setDocumentToDelete(null)
  }

  const handleUploadSuccess = () => {
    setUploadDialogOpen(false)
    router.refresh()
  }

  // ---------------------------------------------------------------------------
  // Toolbar
  // ---------------------------------------------------------------------------

  const toolbar = (
    <div className="space-y-4 mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        {/* Search */}
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Rechercher un document..."
            value={currentSearch}
            onChange={(e) => updateParams({ search: e.target.value || null })}
            className="pl-9"
          />
        </div>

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

        {/* Add document button */}
        <Button
          size="sm"
          className="h-9"
          onClick={() => setUploadDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Ajouter un document
        </Button>

        {/* Reset filters */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-9"
            onClick={() =>
              updateParams({
                search: null,
                categoryId: null,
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
        {total} document{total !== 1 ? "s" : ""}
      </p>
    </div>
  )

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  if (documents.length === 0 && !hasActiveFilters) {
    return (
      <div>
        {toolbar}
        <EmptyState
          icon={FolderOpen}
          title="Aucun document"
          description="Commencez par ajouter votre premier document."
          action={
            <Button onClick={() => setUploadDialogOpen(true)}>
              <Plus className="h-4 w-4" />
              Ajouter un document
            </Button>
          }
        />
        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          categories={categories}
          onSuccess={handleUploadSuccess}
        />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Empty search state
  // ---------------------------------------------------------------------------

  if (documents.length === 0 && hasActiveFilters) {
    return (
      <div>
        {toolbar}
        <EmptyState
          icon={Search}
          title="Aucun resultat"
          description="Aucun document ne correspond a vos criteres de recherche. Essayez de modifier vos filtres."
        />
        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          categories={categories}
          onSuccess={handleUploadSuccess}
        />
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className={cn(isPending && "opacity-60 pointer-events-none transition-opacity")}>
      {toolbar}

      {/* Document cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => {
          const IconComponent = getFileIcon(doc.mimeType)
          const iconColorClass = getFileIconColor(doc.mimeType)

          return (
            <div
              key={doc.id}
              className="rounded-xl border border-admin-border bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Header: icon + name + category */}
              <div className="flex items-start gap-3 mb-3">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    iconColorClass
                  )}
                >
                  <IconComponent className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-admin-text-primary truncate">
                    {doc.name}
                  </h3>
                  <Badge
                    variant="secondary"
                    className="mt-1 text-[10px] bg-admin-primary/10 text-admin-primary border-0"
                  >
                    {doc.category.name}
                  </Badge>
                </div>
              </div>

              {/* Meta information */}
              <div className="space-y-1.5 text-xs text-admin-text-secondary">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="h-3 w-3 shrink-0" />
                  <span>{formatFileSize(doc.sizeBytes)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3 w-3 shrink-0" />
                  <span>{formatDate(doc.createdAt)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="h-3 w-3 shrink-0" />
                  <span>
                    {doc.uploadedBy.firstName} {doc.uploadedBy.lastName}
                  </span>
                </div>
              </div>

              {/* Linked entities */}
              {(doc.client || doc.vehicle || doc.deal) && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {doc.client && (
                    <Link
                      href={`/admin/crm/clients/${doc.client.id}`}
                      className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      <User className="h-2.5 w-2.5" />
                      {doc.client.firstName} {doc.client.lastName}
                    </Link>
                  )}
                  {doc.vehicle && (
                    <Link
                      href={`/admin/vehicules/${doc.vehicle.id}`}
                      className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-[10px] font-medium text-purple-700 hover:bg-purple-100 transition-colors"
                    >
                      <Car className="h-2.5 w-2.5" />
                      {doc.vehicle.brand} {doc.vehicle.model}
                    </Link>
                  )}
                  {doc.deal && (
                    <Link
                      href={`/admin/crm/pipeline`}
                      className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-medium text-green-700 hover:bg-green-100 transition-colors"
                    >
                      <Handshake className="h-2.5 w-2.5" />
                      Affaire
                    </Link>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-admin-border">
                <Button variant="outline" size="sm" className="h-8 text-xs" asChild>
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Ouvrir
                  </a>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 ml-auto text-red-500 hover:text-red-700 hover:bg-red-50"
                  onClick={() => {
                    setDocumentToDelete(doc)
                    setDeleteDialogOpen(true)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Supprimer</span>
                </Button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <DataTablePagination
          page={page}
          totalPages={totalPages}
          total={total}
          perPage={perPage}
          onPageChange={(newPage) => updateParams({ page: String(newPage) })}
          onPerPageChange={(newPerPage) =>
            updateParams({ perPage: String(newPerPage), page: null })
          }
        />
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le document"
        description={
          documentToDelete
            ? `Etes-vous sur de vouloir supprimer "${documentToDelete.name}" ? Cette action est irreversible.`
            : ""
        }
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />

      {/* Upload dialog */}
      <DocumentUploadDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        categories={categories}
        onSuccess={handleUploadSuccess}
      />
    </div>
  )
}
