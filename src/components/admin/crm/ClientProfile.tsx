"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  Pencil,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Building2,
  User,
  Calendar,
  Globe,
  Banknote,
  FileText,
  MessageSquare,
  Clock,
  Plus,
  Send,
} from "lucide-react"

import { cn, formatDate, formatPrice } from "@/lib/utils"
import { deleteClient } from "@/lib/actions/crm"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"
import { EmptyState } from "@/components/admin/shared/EmptyState"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ClientProfileProps {
  client: Record<string, unknown> & {
    id: string
    type: string
    firstName?: string | null
    lastName?: string | null
    companyName?: string | null
    companyVat?: string | null
    dateOfBirth?: string | Date | null
    email?: string | null
    phone?: string | null
    mobile?: string | null
    address?: string | null
    city?: string | null
    postalCode?: string | null
    canton?: string | null
    country?: string | null
    source?: string | null
    preferredLanguage?: string | null
    budget?: number | string | null
    preferredBrands?: string[] | null
    financingPreference?: string | null
    notes?: string | null
    createdAt: string | Date
    updatedAt?: string | Date
    leads?: LeadItem[]
    deals?: DealItem[]
    documents?: DocumentItem[]
    clientNotes?: NoteItem[]
  }
}

type LeadItem = {
  id: string
  title?: string | null
  status: string
  score?: string | null
  source?: string | null
  createdAt: string | Date
  vehicle?: { brand: string; model: string; year: number } | null
}

type DealItem = {
  id: string
  title?: string | null
  amount?: number | string | null
  createdAt: string | Date
  stage?: { name: string; color?: string | null } | null
  vehicle?: { brand: string; model: string; year: number } | null
}

type DocumentItem = {
  id: string
  name: string
  type?: string | null
  url?: string | null
  createdAt: string | Date
}

type NoteItem = {
  id: string
  content: string
  createdAt: string | Date
  author?: { firstName?: string; lastName?: string } | null
}

// ---------------------------------------------------------------------------
// Label maps
// ---------------------------------------------------------------------------

const LEAD_STATUS_LABELS: Record<string, { label: string; className: string }> = {
  NEW: { label: "Nouveau", className: "bg-blue-50 text-blue-700 border-blue-200" },
  CONTACTED: { label: "Contacte", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  QUALIFIED: { label: "Qualifie", className: "bg-green-50 text-green-700 border-green-200" },
  CONVERTED: { label: "Converti", className: "bg-purple-50 text-purple-700 border-purple-200" },
  LOST: { label: "Perdu", className: "bg-red-50 text-red-700 border-red-200" },
}

const LEAD_SCORE_LABELS: Record<string, { label: string; className: string }> = {
  HOT: { label: "Chaud", className: "bg-red-50 text-red-700 border-red-200" },
  WARM: { label: "Tiede", className: "bg-orange-50 text-orange-700 border-orange-200" },
  COLD: { label: "Froid", className: "bg-blue-50 text-blue-700 border-blue-200" },
}

const SOURCE_LABELS: Record<string, string> = {
  WEBSITE: "Site web",
  PHONE: "Telephone",
  WALKIN: "Visite",
  REFERRAL: "Recommandation",
  AUTOSCOUT: "AutoScout24",
  OTHER: "Autre",
}

const LANGUAGE_LABELS: Record<string, string> = {
  fr: "Francais",
  de: "Allemand",
  en: "Anglais",
  it: "Italien",
  pt: "Portugais",
}

const FINANCING_LABELS: Record<string, string> = {
  CASH: "Comptant",
  LEASING: "Leasing",
  CREDIT: "Credit",
  OTHER: "Autre",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ClientProfile({ client }: ClientProfileProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [noteText, setNoteText] = useState("")
  const [isSubmittingNote, setIsSubmittingNote] = useState(false)
  const [deleteNoteDialogOpen, setDeleteNoteDialogOpen] = useState(false)
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null)

  const leads = (client.leads ?? []) as LeadItem[]
  const deals = (client.deals ?? []) as DealItem[]
  const documents = (client.documents ?? []) as DocumentItem[]
  const notes = (client.clientNotes ?? []) as NoteItem[]

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleDeleteClient = async () => {
    const result = await deleteClient(client.id)
    if (result.success) {
      toast.success("Client supprime avec succes")
      router.push("/admin/crm/clients")
    } else {
      toast.error(result.error)
    }
  }

  const handleAddNote = async () => {
    if (!noteText.trim()) return

    setIsSubmittingNote(true)
    try {
      // Dynamically import to avoid circular dependency issues
      const { createNote } = await import("@/lib/actions/crm")
      const result = await createNote({
        clientId: client.id,
        content: noteText.trim(),
      })
      if (result.success) {
        toast.success("Note ajoutee")
        setNoteText("")
        router.refresh()
      } else {
        toast.error(result.error ?? "Erreur lors de l'ajout de la note")
      }
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setIsSubmittingNote(false)
    }
  }

  const handleDeleteNote = async () => {
    if (!noteToDelete) return

    try {
      const { deleteNote } = await import("@/lib/actions/crm")
      const result = await deleteNote(noteToDelete)
      if (result.success) {
        toast.success("Note supprimee")
        router.refresh()
      } else {
        toast.error(result.error ?? "Erreur lors de la suppression")
      }
    } catch {
      toast.error("Une erreur est survenue")
    }
    setNoteToDelete(null)
  }

  // ---------------------------------------------------------------------------
  // Info row helper
  // ---------------------------------------------------------------------------

  function InfoRow({
    icon: Icon,
    label,
    value,
  }: {
    icon: React.ComponentType<{ className?: string }>
    label: string
    value: string | null | undefined
  }) {
    if (!value) return null
    return (
      <div className="flex items-start gap-3">
        <Icon className="h-4 w-4 text-admin-text-secondary mt-0.5 shrink-0" />
        <div>
          <p className="text-xs text-admin-text-secondary">{label}</p>
          <p className="text-sm text-admin-text-primary">{value}</p>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="space-y-6">
      {/* Quick actions */}
      <div className="flex items-center gap-3">
        <Button asChild variant="outline">
          <Link href={`/admin/crm/clients/${client.id}?tab=edit`}>
            <Pencil className="h-4 w-4" />
            Modifier
          </Link>
        </Button>
        <Button
          variant="outline"
          className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
          onClick={() => setDeleteDialogOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Supprimer
        </Button>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap mb-6">
          <TabsTrigger value="profile">Profil</TabsTrigger>
          <TabsTrigger value="leads">
            Leads ({leads.length})
          </TabsTrigger>
          <TabsTrigger value="deals">
            Affaires ({deals.length})
          </TabsTrigger>
          <TabsTrigger value="documents">
            Documents ({documents.length})
          </TabsTrigger>
          <TabsTrigger value="notes">
            Notes ({notes.length})
          </TabsTrigger>
          <TabsTrigger value="history">Historique</TabsTrigger>
        </TabsList>

        {/* ================================================================ */}
        {/* TAB: Profil                                                      */}
        {/* ================================================================ */}
        <TabsContent value="profile">
          <div className="rounded-xl border border-admin-border bg-white p-6">
            <h3 className="text-lg font-semibold text-admin-text-primary mb-6">
              Informations du client
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Identity */}
              {client.type === "INDIVIDUAL" && (
                <>
                  <InfoRow
                    icon={User}
                    label="Prenom"
                    value={client.firstName}
                  />
                  <InfoRow
                    icon={User}
                    label="Nom"
                    value={client.lastName}
                  />
                  {client.dateOfBirth && (
                    <InfoRow
                      icon={Calendar}
                      label="Date de naissance"
                      value={formatDate(client.dateOfBirth)}
                    />
                  )}
                </>
              )}

              {client.type === "COMPANY" && (
                <>
                  <InfoRow
                    icon={Building2}
                    label="Raison sociale"
                    value={client.companyName}
                  />
                  <InfoRow
                    icon={Building2}
                    label="Numero TVA"
                    value={client.companyVat}
                  />
                </>
              )}

              {/* Contact */}
              <InfoRow icon={Mail} label="Email" value={client.email} />
              <InfoRow icon={Phone} label="Telephone" value={client.phone} />
              <InfoRow icon={Phone} label="Mobile" value={client.mobile} />

              {/* Address */}
              <InfoRow
                icon={MapPin}
                label="Adresse"
                value={
                  [client.address, client.postalCode, client.city]
                    .filter(Boolean)
                    .join(", ") || null
                }
              />
              <InfoRow icon={MapPin} label="Canton" value={client.canton} />
              <InfoRow icon={Globe} label="Pays" value={client.country} />

              <Separator className="col-span-full" />

              {/* Preferences */}
              <InfoRow
                icon={Globe}
                label="Langue preferee"
                value={
                  client.preferredLanguage
                    ? LANGUAGE_LABELS[client.preferredLanguage] ??
                      client.preferredLanguage
                    : null
                }
              />
              <InfoRow
                icon={User}
                label="Source"
                value={
                  client.source
                    ? SOURCE_LABELS[client.source] ?? client.source
                    : null
                }
              />
              <InfoRow
                icon={Banknote}
                label="Budget"
                value={
                  client.budget
                    ? formatPrice(Number(client.budget))
                    : null
                }
              />
              <InfoRow
                icon={Banknote}
                label="Financement"
                value={
                  client.financingPreference
                    ? FINANCING_LABELS[client.financingPreference] ??
                      client.financingPreference
                    : null
                }
              />

              {/* Preferred brands */}
              {client.preferredBrands &&
                Array.isArray(client.preferredBrands) &&
                client.preferredBrands.length > 0 && (
                  <div className="col-span-full flex items-start gap-3">
                    <User className="h-4 w-4 text-admin-text-secondary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-admin-text-secondary mb-1">
                        Marques preferees
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {client.preferredBrands.map((brand: string) => (
                          <Badge key={brand} variant="secondary">
                            {brand}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              <Separator className="col-span-full" />

              {/* Meta */}
              <InfoRow
                icon={Calendar}
                label="Date de creation"
                value={formatDate(client.createdAt)}
              />
              {client.updatedAt && (
                <InfoRow
                  icon={Calendar}
                  label="Derniere modification"
                  value={formatDate(client.updatedAt)}
                />
              )}
            </div>

            {/* Notes */}
            {client.notes && (
              <div className="mt-6 pt-6 border-t border-admin-border">
                <p className="text-xs text-admin-text-secondary mb-1">
                  Notes internes
                </p>
                <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                  {String(client.notes)}
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB: Leads                                                       */}
        {/* ================================================================ */}
        <TabsContent value="leads">
          <div className="rounded-xl border border-admin-border bg-white overflow-hidden">
            {leads.length === 0 ? (
              <EmptyState
                icon={User}
                title="Aucun lead"
                description="Ce client n'a pas encore de leads associes."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-admin-bg-subtle hover:bg-admin-bg-subtle border-admin-border">
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Titre
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Vehicule
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Statut
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Score
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Source
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => {
                    const statusConfig = LEAD_STATUS_LABELS[lead.status]
                    const scoreConfig = lead.score
                      ? LEAD_SCORE_LABELS[lead.score]
                      : null

                    return (
                      <TableRow
                        key={lead.id}
                        className="border-admin-border hover:bg-admin-bg-subtle/50"
                      >
                        <TableCell className="font-medium text-admin-text-primary">
                          {lead.title || "—"}
                        </TableCell>
                        <TableCell className="text-sm text-admin-text-secondary">
                          {lead.vehicle
                            ? `${lead.vehicle.brand} ${lead.vehicle.model} ${lead.vehicle.year}`
                            : "—"}
                        </TableCell>
                        <TableCell>
                          {statusConfig ? (
                            <Badge
                              variant="secondary"
                              className={statusConfig.className}
                            >
                              {statusConfig.label}
                            </Badge>
                          ) : (
                            <span className="text-sm">{lead.status}</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {scoreConfig ? (
                            <Badge
                              variant="secondary"
                              className={scoreConfig.className}
                            >
                              {scoreConfig.label}
                            </Badge>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-admin-text-secondary">
                          {lead.source
                            ? SOURCE_LABELS[lead.source] ?? lead.source
                            : "—"}
                        </TableCell>
                        <TableCell className="text-sm text-admin-text-secondary">
                          {formatDate(lead.createdAt)}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB: Affaires                                                    */}
        {/* ================================================================ */}
        <TabsContent value="deals">
          <div className="rounded-xl border border-admin-border bg-white overflow-hidden">
            {deals.length === 0 ? (
              <EmptyState
                icon={Banknote}
                title="Aucune affaire"
                description="Ce client n'a pas encore d'affaires associees."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-admin-bg-subtle hover:bg-admin-bg-subtle border-admin-border">
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Titre
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Vehicule
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Etape
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Montant
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Date
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {deals.map((deal) => (
                    <TableRow
                      key={deal.id}
                      className="border-admin-border hover:bg-admin-bg-subtle/50"
                    >
                      <TableCell className="font-medium text-admin-text-primary">
                        {deal.title || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-admin-text-secondary">
                        {deal.vehicle
                          ? `${deal.vehicle.brand} ${deal.vehicle.model} ${deal.vehicle.year}`
                          : "—"}
                      </TableCell>
                      <TableCell>
                        {deal.stage ? (
                          <Badge
                            variant="secondary"
                            style={
                              deal.stage.color
                                ? {
                                    backgroundColor: `${deal.stage.color}20`,
                                    color: deal.stage.color,
                                    borderColor: `${deal.stage.color}40`,
                                  }
                                : undefined
                            }
                          >
                            {deal.stage.name}
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="text-sm font-medium">
                        {deal.amount
                          ? formatPrice(Number(deal.amount))
                          : "—"}
                      </TableCell>
                      <TableCell className="text-sm text-admin-text-secondary">
                        {formatDate(deal.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB: Documents                                                   */}
        {/* ================================================================ */}
        <TabsContent value="documents">
          <div className="rounded-xl border border-admin-border bg-white overflow-hidden">
            {documents.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="Aucun document"
                description="Ce client n'a pas encore de documents associes."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-admin-bg-subtle hover:bg-admin-bg-subtle border-admin-border">
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Nom
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Type
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Date
                    </TableHead>
                    <TableHead className="text-xs font-semibold uppercase tracking-wider text-admin-text-secondary">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow
                      key={doc.id}
                      className="border-admin-border hover:bg-admin-bg-subtle/50"
                    >
                      <TableCell className="font-medium text-admin-text-primary">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-admin-text-secondary" />
                          {doc.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-admin-text-secondary">
                        {doc.type || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-admin-text-secondary">
                        {formatDate(doc.createdAt)}
                      </TableCell>
                      <TableCell>
                        {doc.url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a
                              href={doc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Telecharger
                            </a>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB: Notes                                                       */}
        {/* ================================================================ */}
        <TabsContent value="notes">
          <div className="space-y-6">
            {/* Add note form */}
            <div className="rounded-xl border border-admin-border bg-white p-6">
              <h4 className="text-sm font-semibold text-admin-text-primary mb-3">
                Ajouter une note
              </h4>
              <div className="space-y-3">
                <Textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Ecrire une note..."
                  className="resize-none"
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleAddNote}
                    disabled={isSubmittingNote || !noteText.trim()}
                  >
                    <Send className="h-4 w-4" />
                    Ajouter
                  </Button>
                </div>
              </div>
            </div>

            {/* Notes list */}
            {notes.length === 0 ? (
              <div className="rounded-xl border border-admin-border bg-white overflow-hidden">
                <EmptyState
                  icon={MessageSquare}
                  title="Aucune note"
                  description="Ajoutez une premiere note pour ce client."
                />
              </div>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-admin-border bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                          {note.content}
                        </p>
                        <div className="flex items-center gap-2 mt-3 text-xs text-admin-text-secondary">
                          <Clock className="h-3 w-3" />
                          {formatDate(note.createdAt)}
                          {note.author && (
                            <>
                              <span>—</span>
                              <span>
                                {note.author.firstName} {note.author.lastName}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 shrink-0"
                        onClick={() => {
                          setNoteToDelete(note.id)
                          setDeleteNoteDialogOpen(true)
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Supprimer</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB: Historique                                                   */}
        {/* ================================================================ */}
        <TabsContent value="history">
          <div className="rounded-xl border border-admin-border bg-white overflow-hidden">
            <EmptyState
              icon={Clock}
              title="Historique d'activite"
              description="L'historique des activites de ce client sera disponible prochainement."
            />
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete client dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le client"
        description="Etes-vous sur de vouloir supprimer ce client ? Cette action est irreversible et supprimera toutes les donnees associees."
        onConfirm={handleDeleteClient}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />

      {/* Delete note dialog */}
      <ConfirmDialog
        open={deleteNoteDialogOpen}
        onOpenChange={setDeleteNoteDialogOpen}
        title="Supprimer la note"
        description="Etes-vous sur de vouloir supprimer cette note ?"
        onConfirm={handleDeleteNote}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  )
}
