"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  User,
  Car,
  Calendar,
  Banknote,
  FileText,
  Pencil,
  Trash2,
  ArrowRightLeft,
  Clock,
  MessageSquare,
  Send,
  Pin,
  X,
} from "lucide-react"

import { cn, formatPrice, formatDate, getInitials } from "@/lib/utils"
import {
  deleteDeal,
  moveDealToStage,
  createNote,
  deleteNote,
} from "@/lib/actions/crm"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type DealFull = {
  id: string
  title: string
  value: unknown
  stageId: string
  clientId: string
  vehicleId: string | null
  advisorId: string
  offeredPrice: unknown
  finalPrice: unknown
  margin: unknown
  financingType: string | null
  financingDetails: string | null
  probability: number | null
  expectedCloseDate: Date | null
  actualCloseDate: Date | null
  lostReason: string | null
  sortOrder: number
  createdAt: Date
  updatedAt: Date
  client: {
    id: string
    firstName: string | null
    lastName: string | null
    companyName: string | null
    email: string | null
    phone: string | null
  }
  vehicle: {
    id: string
    slug: string
    brand: string
    model: string
    year: number
  } | null
  stage: {
    id: string
    name: string
    slug: string
    color: string
    isClosed: boolean
    isWon: boolean
  }
  advisor: {
    id: string
    firstName: string
    lastName: string
    email: string
    avatarUrl: string | null
  }
  stageHistory: {
    id: string
    fromStageId: string | null
    toStageId: string
    note: string | null
    changedAt: Date
  }[]
  notes: {
    id: string
    content: string
    isPinned: boolean
    createdAt: Date
    author: {
      id: string
      firstName: string
      lastName: string
    }
  }[]
  documents: {
    id: string
    name: string
    fileUrl: string
    mimeType: string
    createdAt: Date
    category: {
      name: string
    }
  }[]
  _count: {
    leads: number
    documents: number
    notes: number
    appointments: number
    stageHistory: number
  }
}

type PipelineStage = {
  id: string
  name: string
  slug: string
  color: string
  isClosed: boolean
  isWon: boolean
}

interface DealDetailProps {
  deal: DealFull
  stages: PipelineStage[]
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getClientName(client: DealFull["client"]): string {
  if (client.companyName) return client.companyName
  return (
    [client.firstName, client.lastName].filter(Boolean).join(" ") ||
    "Client inconnu"
  )
}

function getDaysInPipeline(createdAt: Date): number {
  const now = new Date()
  const created = new Date(createdAt)
  const diff = now.getTime() - created.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DealDetail({ deal, stages }: DealDetailProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [noteContent, setNoteContent] = useState("")

  const value = deal.value ? Number(deal.value) : 0
  const offeredPrice = deal.offeredPrice ? Number(deal.offeredPrice) : null
  const finalPrice = deal.finalPrice ? Number(deal.finalPrice) : null
  const margin = deal.margin ? Number(deal.margin) : null

  // -----------------------------------------------------------------------
  // Actions
  // -----------------------------------------------------------------------

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteDeal(deal.id)
      if (result.success) {
        toast.success("Affaire supprimee")
        router.push("/admin/crm/pipeline")
      } else {
        toast.error("error" in result ? (result.error as string) : "Erreur")
      }
    })
  }

  function handleMoveStage(toStageId: string) {
    startTransition(async () => {
      const result = await moveDealToStage(deal.id, toStageId)
      if (result.success) {
        toast.success("Affaire deplacee")
        router.refresh()
      } else {
        toast.error("error" in result ? (result.error as string) : "Erreur")
      }
    })
  }

  function handleAddNote() {
    if (!noteContent.trim()) return

    startTransition(async () => {
      const result = await createNote({
        content: noteContent.trim(),
        dealId: deal.id,
      })
      if (result.success) {
        toast.success("Note ajoutee")
        setNoteContent("")
        router.refresh()
      } else {
        toast.error("error" in result ? (result.error as string) : "Erreur")
      }
    })
  }

  function handleDeleteNote(noteId: string) {
    startTransition(async () => {
      const result = await deleteNote(noteId)
      if (result.success) {
        toast.success("Note supprimee")
        router.refresh()
      } else {
        toast.error("error" in result ? (result.error as string) : "Erreur")
      }
    })
  }

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Header area with stage badge and probability */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge
          className="text-white text-xs"
          style={{ backgroundColor: deal.stage.color }}
        >
          {deal.stage.name}
        </Badge>
        {deal.probability !== null && (
          <Badge variant="secondary">
            {deal.probability}% de probabilite
          </Badge>
        )}
        <span className="text-sm text-admin-text-muted">
          <Clock className="inline h-3.5 w-3.5 mr-1" />
          {getDaysInPipeline(deal.createdAt)} jours dans le pipeline
        </span>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/admin/crm/pipeline/${deal.id}/modifier`}>
            <Pencil className="h-4 w-4" />
            Modifier
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={isPending}>
              <ArrowRightLeft className="h-4 w-4" />
              Changer d&apos;etape
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {stages
              .filter((s) => s.id !== deal.stageId)
              .map((stage) => (
                <DropdownMenuItem
                  key={stage.id}
                  onClick={() => handleMoveStage(stage.id)}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: stage.color }}
                    />
                    {stage.name}
                  </div>
                </DropdownMenuItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="outline"
          size="sm"
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => setShowDeleteDialog(true)}
          disabled={isPending}
        >
          <Trash2 className="h-4 w-4" />
          Supprimer
        </Button>
      </div>

      <Separator />

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Deal info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Financial info */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-4 flex items-center gap-2">
              <Banknote className="h-4 w-4" />
              Informations financieres
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-admin-text-muted">Valeur</p>
                <p className="text-sm font-semibold text-admin-text-primary font-mono">
                  {value > 0 ? formatPrice(value) : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-admin-text-muted">Prix propose</p>
                <p className="text-sm font-semibold text-admin-text-primary font-mono">
                  {offeredPrice ? formatPrice(offeredPrice) : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-admin-text-muted">Prix final</p>
                <p className="text-sm font-semibold text-admin-text-primary font-mono">
                  {finalPrice ? formatPrice(finalPrice) : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-admin-text-muted">Marge</p>
                <p className="text-sm font-semibold text-admin-text-primary font-mono">
                  {margin ? formatPrice(margin) : "-"}
                </p>
              </div>
            </div>

            {(deal.financingType || deal.financingDetails) && (
              <>
                <Separator className="my-4" />
                <div className="space-y-2">
                  {deal.financingType && (
                    <div>
                      <p className="text-xs text-admin-text-muted">
                        Type de financement
                      </p>
                      <p className="text-sm text-admin-text-primary">
                        {deal.financingType}
                      </p>
                    </div>
                  )}
                  {deal.financingDetails && (
                    <div>
                      <p className="text-xs text-admin-text-muted">
                        Details du financement
                      </p>
                      <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                        {deal.financingDetails}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Dates */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-4 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Dates
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-admin-text-muted">Cree le</p>
                <p className="text-sm text-admin-text-primary">
                  {formatDate(deal.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-xs text-admin-text-muted">
                  Conclusion prevue
                </p>
                <p className="text-sm text-admin-text-primary">
                  {deal.expectedCloseDate
                    ? formatDate(deal.expectedCloseDate)
                    : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-admin-text-muted">
                  Conclusion reelle
                </p>
                <p className="text-sm text-admin-text-primary">
                  {deal.actualCloseDate
                    ? formatDate(deal.actualCloseDate)
                    : "-"}
                </p>
              </div>
            </div>

            {deal.lostReason && (
              <>
                <Separator className="my-4" />
                <div>
                  <p className="text-xs text-red-500 font-medium">
                    Raison de la perte
                  </p>
                  <p className="text-sm text-admin-text-primary mt-1">
                    {deal.lostReason}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Stage history timeline */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-4 flex items-center gap-2">
              <ArrowRightLeft className="h-4 w-4" />
              Historique des etapes
            </h3>
            {deal.stageHistory.length > 0 ? (
              <div className="relative space-y-4">
                {/* Timeline line */}
                <div className="absolute left-3 top-2 bottom-2 w-px bg-admin-border" />

                {deal.stageHistory.map((entry) => {
                  const toStage = stages.find(
                    (s) => s.id === entry.toStageId
                  )
                  const fromStage = entry.fromStageId
                    ? stages.find((s) => s.id === entry.fromStageId)
                    : null

                  return (
                    <div key={entry.id} className="relative flex gap-3 pl-0">
                      <div
                        className="relative z-10 mt-1 h-6 w-6 rounded-full border-2 border-white flex-shrink-0 flex items-center justify-center"
                        style={{
                          backgroundColor: toStage?.color ?? "#6B7280",
                        }}
                      >
                        <div className="h-2 w-2 rounded-full bg-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-admin-text-primary">
                          {fromStage ? (
                            <>
                              <span className="font-medium">
                                {fromStage.name}
                              </span>
                              {" -> "}
                              <span className="font-medium">
                                {toStage?.name ?? "Inconnu"}
                              </span>
                            </>
                          ) : (
                            <span className="font-medium">
                              {toStage?.name ?? "Inconnu"}
                            </span>
                          )}
                        </p>
                        {entry.note && (
                          <p className="text-xs text-admin-text-secondary mt-0.5">
                            {entry.note}
                          </p>
                        )}
                        <p className="text-[10px] text-admin-text-muted mt-0.5">
                          {formatDate(entry.changedAt)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-admin-text-muted">
                Aucun historique d&apos;etape
              </p>
            )}
          </div>

          {/* Notes section */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-4 flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Notes ({deal.notes.length})
            </h3>

            {/* Add note */}
            <div className="flex gap-2 mb-4">
              <Textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Ajouter une note..."
                rows={2}
                className="flex-1"
              />
              <Button
                size="sm"
                onClick={handleAddNote}
                disabled={isPending || !noteContent.trim()}
                className="self-end"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>

            {/* Notes list */}
            {deal.notes.length > 0 ? (
              <div className="space-y-3">
                {deal.notes.map((note) => (
                  <div
                    key={note.id}
                    className={cn(
                      "rounded-lg border border-admin-border p-3",
                      note.isPinned && "border-amber-300 bg-amber-50/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-admin-primary/10 text-[10px] font-medium text-admin-primary">
                          {getInitials(
                            note.author.firstName,
                            note.author.lastName
                          )}
                        </div>
                        <span className="text-xs font-medium text-admin-text-primary">
                          {note.author.firstName} {note.author.lastName}
                        </span>
                        <span className="text-[10px] text-admin-text-muted">
                          {formatDate(note.createdAt)}
                        </span>
                        {note.isPinned && (
                          <Pin className="h-3 w-3 text-amber-500" />
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-admin-text-muted hover:text-red-500 transition-colors"
                        disabled={isPending}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-sm text-admin-text-primary mt-2 whitespace-pre-wrap">
                      {note.content}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-admin-text-muted">Aucune note</p>
            )}
          </div>

          {/* Documents section */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-4 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Documents ({deal.documents.length})
            </h3>
            {deal.documents.length > 0 ? (
              <div className="space-y-2">
                {deal.documents.map((doc) => (
                  <a
                    key={doc.id}
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg border border-admin-border p-3 hover:bg-admin-surface-hover transition-colors"
                  >
                    <FileText className="h-4 w-4 text-admin-text-muted flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-admin-text-primary truncate">
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-admin-text-muted">
                        {doc.category.name} - {formatDate(doc.createdAt)}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-admin-text-muted">Aucun document</p>
            )}
          </div>
        </div>

        {/* Right column: Client, Vehicle, Advisor */}
        <div className="space-y-6">
          {/* Client card */}
          <Link
            href={`/admin/crm/clients/${deal.client.id}`}
            className="block rounded-xl border border-admin-border bg-white p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="text-base font-semibold text-admin-text-primary mb-3 flex items-center gap-2">
              <User className="h-4 w-4" />
              Client
            </h3>
            <p className="text-sm font-medium text-admin-text-primary">
              {getClientName(deal.client)}
            </p>
            {deal.client.email && (
              <p className="text-xs text-admin-text-secondary mt-1">
                {deal.client.email}
              </p>
            )}
            {deal.client.phone && (
              <p className="text-xs text-admin-text-secondary mt-0.5">
                {deal.client.phone}
              </p>
            )}
          </Link>

          {/* Vehicle card */}
          {deal.vehicle && (
            <Link
              href={`/admin/vehicules/${deal.vehicle.id}`}
              className="block rounded-xl border border-admin-border bg-white p-6 hover:shadow-md transition-shadow"
            >
              <h3 className="text-base font-semibold text-admin-text-primary mb-3 flex items-center gap-2">
                <Car className="h-4 w-4" />
                Vehicule
              </h3>
              <p className="text-sm font-medium text-admin-text-primary">
                {deal.vehicle.brand} {deal.vehicle.model}
              </p>
              <p className="text-xs text-admin-text-secondary mt-1">
                Annee {deal.vehicle.year}
              </p>
            </Link>
          )}

          {/* Advisor card */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-3">
              Conseiller
            </h3>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-primary/10 text-sm font-semibold text-admin-primary">
                {getInitials(deal.advisor.firstName, deal.advisor.lastName)}
              </div>
              <div>
                <p className="text-sm font-medium text-admin-text-primary">
                  {deal.advisor.firstName} {deal.advisor.lastName}
                </p>
                <p className="text-xs text-admin-text-secondary">
                  {deal.advisor.email}
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-base font-semibold text-admin-text-primary mb-3">
              Compteurs
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-admin-text-secondary">Leads</span>
                <span className="font-medium text-admin-text-primary">
                  {deal._count.leads}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-admin-text-secondary">Documents</span>
                <span className="font-medium text-admin-text-primary">
                  {deal._count.documents}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-admin-text-secondary">Notes</span>
                <span className="font-medium text-admin-text-primary">
                  {deal._count.notes}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-admin-text-secondary">Rendez-vous</span>
                <span className="font-medium text-admin-text-primary">
                  {deal._count.appointments}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-admin-text-secondary">
                  Changements d&apos;etape
                </span>
                <span className="font-medium text-admin-text-primary">
                  {deal._count.stageHistory}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Supprimer l'affaire"
        description={`Etes-vous sur de vouloir supprimer l'affaire "${deal.title}" ? Cette action est irreversible.`}
        onConfirm={handleDelete}
        confirmText="Supprimer"
        variant="danger"
      />
    </div>
  )
}
