"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  Pencil,
  Trash2,
  UserCheck,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  Car,
  User,
  ArrowLeft,
  Plus,
  X,
  Loader2,
} from "lucide-react"

import { cn, formatDate } from "@/lib/utils"
import { type LeadSource, type LeadScore, type LeadStatus } from "@/generated/prisma/enums"
import { deleteLead, convertLeadToClient, assignLead, createNote } from "@/lib/actions/crm"

import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

interface LeadDetailProps {
  lead: Record<string, unknown> & {
    id: string
    source: LeadSource
    sourceDetail: string | null
    firstName: string
    lastName: string
    email: string
    phone: string | null
    message: string | null
    score: LeadScore
    status: LeadStatus
    createdAt: Date | string
    updatedAt: Date | string
    assignedToId: string | null
    vehicleId: string | null
    clientId: string | null
    client: { id: string; firstName: string | null; lastName: string | null } | null
    vehicleOfInterest: {
      id: string
      brand: string
      model: string
      year: number
    } | null
    assignedTo: { id: string; firstName: string; lastName: string } | null
    notes: { id: string; content: string; createdAt: Date | string; isPinned?: boolean; author: { firstName: string; lastName: string } }[]
  }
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

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LeadDetail({ lead, advisors }: LeadDetailProps) {
  const router = useRouter()

  // Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [convertDialogOpen, setConvertDialogOpen] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const [newNote, setNewNote] = useState("")
  const [isAddingNote, setIsAddingNote] = useState(false)

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  const handleDelete = async () => {
    const result = await deleteLead(lead.id)
    if (result.success) {
      toast.success("Lead supprime avec succes")
      router.push("/admin/crm/leads")
    } else {
      toast.error(result.error)
    }
  }

  const handleConvert = async () => {
    const result = await convertLeadToClient(lead.id)
    if (result.success) {
      toast.success("Lead converti en client avec succes")
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  const handleAssign = async (advisorId: string) => {
    setIsAssigning(true)
    try {
      const result = await assignLead(lead.id, advisorId)
      if (result.success) {
        toast.success("Conseiller assigne avec succes")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    } finally {
      setIsAssigning(false)
    }
  }

  const handleAddNote = async () => {
    if (!newNote.trim()) return
    setIsAddingNote(true)

    try {
      const result = await createNote({
        content: newNote,
        leadId: lead.id,
      })
      if (result.success) {
        toast.success("Note ajoutee avec succes")
        setNewNote("")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setIsAddingNote(false)
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="outline" size="sm" asChild>
        <Link href="/admin/crm/leads">
          <ArrowLeft className="h-4 w-4" />
          Retour a la liste
        </Link>
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Informations de contact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-sm text-admin-text-secondary">Prenom</p>
                  <p className="text-sm font-medium text-admin-text-primary">
                    {lead.firstName}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-admin-text-secondary">Nom</p>
                  <p className="text-sm font-medium text-admin-text-primary">
                    {lead.lastName}
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm text-admin-text-secondary">
                    <Mail className="h-3.5 w-3.5" />
                    Email
                  </div>
                  <a
                    href={`mailto:${lead.email}`}
                    className="text-sm font-medium text-admin-primary hover:underline"
                  >
                    {lead.email}
                  </a>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm text-admin-text-secondary">
                    <Phone className="h-3.5 w-3.5" />
                    Telephone
                  </div>
                  <p className="text-sm font-medium text-admin-text-primary">
                    {lead.phone || "Non renseigne"}
                  </p>
                </div>
              </div>

              {lead.message && (
                <>
                  <Separator className="my-4" />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-sm text-admin-text-secondary">
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </div>
                    <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                      {lead.message}
                    </p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Source & Qualification */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Source et qualification</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-sm text-admin-text-secondary">Source</p>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      SOURCE_COLORS[lead.source]
                    )}
                  >
                    {SOURCE_LABELS[lead.source]}
                  </span>
                  {lead.sourceDetail && (
                    <p className="text-sm text-admin-text-secondary mt-1">
                      {lead.sourceDetail}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-admin-text-secondary">Score</p>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      SCORE_COLORS[lead.score]
                    )}
                  >
                    {SCORE_LABELS[lead.score]}
                  </span>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-admin-text-secondary">Statut</p>
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
                      STATUS_COLORS[lead.status]
                    )}
                  >
                    {STATUS_LABELS[lead.status]}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-sm text-admin-text-secondary">
                    <Calendar className="h-3.5 w-3.5" />
                    Date de creation
                  </div>
                  <p className="text-sm font-medium text-admin-text-primary">
                    {formatDate(lead.createdAt)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vehicle of interest */}
          {lead.vehicleOfInterest && (
            <Card className="border-admin-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Car className="h-5 w-5" />
                  Vehicule d&apos;interet
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-admin-text-primary">
                      {lead.vehicleOfInterest.brand}{" "}
                      {lead.vehicleOfInterest.model}{" "}
                      {lead.vehicleOfInterest.year}
                    </p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link
                      href={`/admin/vehicules/${lead.vehicleOfInterest.id}`}
                    >
                      Voir le vehicule
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Client linked */}
          {lead.client && (
            <Card className="border-admin-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Client associe
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <p className="font-medium text-admin-text-primary">
                    {lead.client.firstName} {lead.client.lastName}
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/admin/crm/clients/${lead.client.id}`}>
                      Voir le profil client
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Existing notes */}
              {lead.notes && lead.notes.length > 0 ? (
                <div className="space-y-3 mb-4">
                  {lead.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-admin-border bg-admin-surface p-3"
                    >
                      <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                        {note.content}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <p className="text-xs text-admin-text-secondary">
                          {note.author.firstName} {note.author.lastName}
                        </p>
                        <span className="text-xs text-admin-text-secondary">
                          &middot;
                        </span>
                        <p className="text-xs text-admin-text-secondary">
                          {formatDate(note.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-admin-text-secondary mb-4">
                  Aucune note pour ce lead.
                </p>
              )}

              {/* Add note */}
              <div className="space-y-3">
                <Textarea
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Ajouter une note..."
                  rows={3}
                />
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  disabled={!newNote.trim() || isAddingNote}
                >
                  {isAddingNote ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Ajouter la note
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href={`/admin/crm/leads/${lead.id}`}>
                  <Pencil className="h-4 w-4" />
                  Modifier le lead
                </Link>
              </Button>

              {lead.status !== "CONVERTED" && !lead.client && (
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setConvertDialogOpen(true)}
                >
                  <UserCheck className="h-4 w-4" />
                  Convertir en client
                </Button>
              )}

              <Separator />

              <Button
                variant="outline"
                className="w-full justify-start text-red-600 hover:text-red-600 hover:bg-red-50"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Supprimer le lead
              </Button>
            </CardContent>
          </Card>

          {/* Advisor assignment */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Conseiller assigne</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {lead.assignedTo && (
                <p className="text-sm font-medium text-admin-text-primary">
                  {lead.assignedTo.firstName} {lead.assignedTo.lastName}
                </p>
              )}
              <Select
                value={lead.assignedToId ?? "none"}
                onValueChange={(value) => {
                  if (value !== "none") {
                    handleAssign(value)
                  }
                }}
                disabled={isAssigning}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selectionner un conseiller" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Aucun</SelectItem>
                  {advisors.map((advisor) => (
                    <SelectItem key={advisor.id} value={advisor.id}>
                      {advisor.firstName} {advisor.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Informations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="space-y-1">
                  <p className="text-xs text-admin-text-secondary">
                    Date de creation
                  </p>
                  <p className="text-sm text-admin-text-primary">
                    {formatDate(lead.createdAt)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-admin-text-secondary">
                    Derniere modification
                  </p>
                  <p className="text-sm text-admin-text-primary">
                    {formatDate(lead.updatedAt)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-admin-text-secondary">ID</p>
                  <p className="text-xs font-mono text-admin-text-secondary">
                    {lead.id}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le lead"
        description={`Etes-vous sur de vouloir supprimer le lead ${lead.firstName} ${lead.lastName} ? Cette action est irreversible.`}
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
        description={`Etes-vous sur de vouloir convertir le lead ${lead.firstName} ${lead.lastName} en client ? Un nouveau profil client sera cree avec les informations du lead.`}
        onConfirm={handleConvert}
        confirmText="Convertir"
        cancelText="Annuler"
      />
    </div>
  )
}
