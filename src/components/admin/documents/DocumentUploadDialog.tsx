"use client"

import { useTransition } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { createDocument } from "@/lib/actions/documents"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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

interface DocumentUploadDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Array<{ id: string; name: string }>
  onSuccess?: () => void
  defaultClientId?: string
  defaultVehicleId?: string
  defaultDealId?: string
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const MIME_TYPES: { value: string; label: string }[] = [
  { value: "application/pdf", label: "PDF" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
  { value: "image/webp", label: "WebP" },
  { value: "application/msword", label: "Word (.doc)" },
  {
    value:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    label: "Word (.docx)",
  },
  { value: "application/vnd.ms-excel", label: "Excel (.xls)" },
  {
    value:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    label: "Excel (.xlsx)",
  },
  { value: "text/plain", label: "Texte (.txt)" },
  { value: "application/zip", label: "ZIP" },
  { value: "application/octet-stream", label: "Autre" },
]

/**
 * Attempt to detect MIME type from file URL extension.
 */
function detectMimeType(url: string): string {
  const ext = url.split(".").pop()?.toLowerCase()
  const map: Record<string, string> = {
    pdf: "application/pdf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    txt: "text/plain",
    zip: "application/zip",
  }
  return ext && map[ext] ? map[ext] : ""
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DocumentUploadDialog({
  open,
  onOpenChange,
  categories,
  onSuccess,
  defaultClientId,
  defaultVehicleId,
  defaultDealId,
}: DocumentUploadDialogProps) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = Object.fromEntries(formData.entries()) as Record<
      string,
      unknown
    >

    // Convert sizeBytes to number
    if (data.sizeBytes) {
      data.sizeBytes = Number(data.sizeBytes)
    }

    // Remove empty optional fields
    const optionalFields = ["description", "clientId", "vehicleId", "dealId"]
    for (const field of optionalFields) {
      if (!data[field]) {
        delete data[field]
      }
    }

    startTransition(async () => {
      const result = await createDocument(data)
      if (result.success) {
        toast.success("Document ajoute avec succes")
        onSuccess?.()
      } else {
        toast.error(result.error ?? "Une erreur est survenue")
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajouter un document</DialogTitle>
          <DialogDescription>
            Renseignez les informations du document a ajouter.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="doc-name">Nom du document *</Label>
            <Input
              id="doc-name"
              name="name"
              required
              placeholder="Ex: Contrat de vente - Porsche 911"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="doc-description">Description</Label>
            <Textarea
              id="doc-description"
              name="description"
              rows={2}
              placeholder="Description optionnelle du document..."
            />
          </div>

          {/* File URL */}
          <div className="space-y-2">
            <Label htmlFor="doc-fileUrl">URL du fichier *</Label>
            <Input
              id="doc-fileUrl"
              name="fileUrl"
              type="url"
              required
              placeholder="https://storage.supabase.co/..."
              onChange={(e) => {
                const url = e.target.value
                if (url) {
                  const detected = detectMimeType(url)
                  if (detected) {
                    // Auto-fill MIME type if we can detect it
                    const mimeSelect = document.querySelector(
                      '[name="mimeType"]'
                    ) as HTMLSelectElement | null
                    if (mimeSelect) {
                      // Trigger a custom event to update the Select component isn't possible directly,
                      // but we set a data attribute for reference
                      mimeSelect.setAttribute(
                        "data-detected-mime",
                        detected
                      )
                    }
                  }
                }
              }}
            />
            <p className="text-xs text-admin-text-secondary">
              Collez l&apos;URL du fichier depuis Supabase Storage
            </p>
          </div>

          {/* MIME Type + Size row */}
          <div className="grid grid-cols-2 gap-4">
            {/* MIME Type */}
            <div className="space-y-2">
              <Label htmlFor="doc-mimeType">Type de fichier *</Label>
              <Select name="mimeType" required>
                <SelectTrigger>
                  <SelectValue placeholder="Selectionner" />
                </SelectTrigger>
                <SelectContent>
                  {MIME_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Size */}
            <div className="space-y-2">
              <Label htmlFor="doc-sizeBytes">Taille (octets) *</Label>
              <Input
                id="doc-sizeBytes"
                name="sizeBytes"
                type="number"
                min="0"
                required
                placeholder="Ex: 1048576"
              />
            </div>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="doc-categoryId">Categorie *</Label>
            <Select name="categoryId" required>
              <SelectTrigger>
                <SelectValue placeholder="Selectionner une categorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Optional linked entities */}
          <div className="space-y-3 rounded-lg border border-admin-border p-4">
            <p className="text-xs font-medium text-admin-text-secondary uppercase tracking-wider">
              Lier a une entite (optionnel)
            </p>

            <div className="grid grid-cols-1 gap-3">
              {/* Client ID */}
              <div className="space-y-1.5">
                <Label htmlFor="doc-clientId" className="text-xs">
                  ID Client
                </Label>
                <Input
                  id="doc-clientId"
                  name="clientId"
                  defaultValue={defaultClientId ?? ""}
                  placeholder="ID du client"
                  className="h-8 text-sm"
                />
              </div>

              {/* Vehicle ID */}
              <div className="space-y-1.5">
                <Label htmlFor="doc-vehicleId" className="text-xs">
                  ID Vehicule
                </Label>
                <Input
                  id="doc-vehicleId"
                  name="vehicleId"
                  defaultValue={defaultVehicleId ?? ""}
                  placeholder="ID du vehicule"
                  className="h-8 text-sm"
                />
              </div>

              {/* Deal ID */}
              <div className="space-y-1.5">
                <Label htmlFor="doc-dealId" className="text-xs">
                  ID Affaire
                </Label>
                <Input
                  id="doc-dealId"
                  name="dealId"
                  defaultValue={defaultDealId ?? ""}
                  placeholder="ID de l'affaire"
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Ajouter le document
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
