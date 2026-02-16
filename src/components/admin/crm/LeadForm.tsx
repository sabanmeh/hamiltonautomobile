"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Loader2, ArrowLeft, Save } from "lucide-react"

import { createLead, updateLead } from "@/lib/actions/crm"
import { type LeadSource, type LeadScore, type LeadStatus } from "@/generated/prisma/enums"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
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

interface LeadFormProps {
  mode: "create" | "edit"
  lead?: {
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
    assignedToId: string | null
    vehicleOfInterestId: string | null
  }
  advisors: { id: string; firstName: string; lastName: string }[]
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const SOURCE_OPTIONS: { value: LeadSource; label: string }[] = [
  { value: "WEBSITE", label: "Site web" },
  { value: "PHONE", label: "Telephone" },
  { value: "WALKIN", label: "Sur place" },
  { value: "REFERRAL", label: "Recommandation" },
  { value: "AUTOSCOUT", label: "AutoScout" },
  { value: "OTHER", label: "Autre" },
]

const SCORE_OPTIONS: { value: LeadScore; label: string }[] = [
  { value: "HOT", label: "Chaud" },
  { value: "WARM", label: "Tiede" },
  { value: "COLD", label: "Froid" },
]

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: "NEW", label: "Nouveau" },
  { value: "CONTACTED", label: "Contacte" },
  { value: "QUALIFIED", label: "Qualifie" },
  { value: "CONVERTED", label: "Converti" },
  { value: "LOST", label: "Perdu" },
]

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LeadForm({ mode, lead, advisors }: LeadFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [source, setSource] = useState<LeadSource>(lead?.source ?? "WEBSITE")
  const [sourceDetail, setSourceDetail] = useState(lead?.sourceDetail ?? "")
  const [firstName, setFirstName] = useState(lead?.firstName ?? "")
  const [lastName, setLastName] = useState(lead?.lastName ?? "")
  const [email, setEmail] = useState(lead?.email ?? "")
  const [phone, setPhone] = useState(lead?.phone ?? "")
  const [message, setMessage] = useState(lead?.message ?? "")
  const [score, setScore] = useState<LeadScore>(lead?.score ?? "WARM")
  const [status, setStatus] = useState<LeadStatus>(lead?.status ?? "NEW")
  const [assignedToId, setAssignedToId] = useState(lead?.assignedToId ?? "")
  const [vehicleId, setVehicleId] = useState(lead?.vehicleOfInterestId ?? "")

  const showSourceDetail = source === "REFERRAL" || source === "OTHER"

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const data: Record<string, unknown> = {
        source,
        firstName,
        lastName,
        email,
        score,
      }
      if (sourceDetail) data.sourceDetail = sourceDetail
      if (phone) data.phone = phone
      if (message) data.message = message
      if (mode === "edit") data.status = status
      if (assignedToId) data.assignedToId = assignedToId
      if (vehicleId) data.vehicleId = vehicleId

      let result: { success: boolean; error?: string }

      if (mode === "create") {
        result = await createLead(data)
      } else {
        result = await updateLead(lead!.id, data)
      }

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Lead cree avec succes"
            : "Lead mis a jour avec succes"
        )
        router.push("/admin/crm/leads")
      } else {
        toast.error(result.error ?? "Une erreur est survenue")
      }
    } catch {
      toast.error("Une erreur est survenue")
    } finally {
      setIsSubmitting(false)
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Source section */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Source
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="source">Source *</Label>
            <Select
              value={source}
              onValueChange={(value) => setSource(value as LeadSource)}
            >
              <SelectTrigger id="source">
                <SelectValue placeholder="Selectionner une source" />
              </SelectTrigger>
              <SelectContent>
                {SOURCE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {showSourceDetail && (
            <div className="space-y-2">
              <Label htmlFor="sourceDetail">Detail de la source</Label>
              <Input
                id="sourceDetail"
                value={sourceDetail}
                onChange={(e) => setSourceDetail(e.target.value)}
                placeholder={
                  source === "REFERRAL"
                    ? "Nom du referent"
                    : "Precision sur la source"
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Contact information */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Informations de contact
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">Prenom *</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Prenom"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Nom *</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Nom"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemple.ch"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Telephone</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+41 XX XXX XX XX"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Message ou notes initiales du lead..."
              rows={4}
            />
          </div>
        </div>
      </div>

      {/* Qualification */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Qualification
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="score">Score</Label>
            <Select
              value={score}
              onValueChange={(value) => setScore(value as LeadScore)}
            >
              <SelectTrigger id="score">
                <SelectValue placeholder="Selectionner un score" />
              </SelectTrigger>
              <SelectContent>
                {SCORE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mode === "edit" && (
            <div className="space-y-2">
              <Label htmlFor="status">Statut</Label>
              <Select
                value={status}
                onValueChange={(value) => setStatus(value as LeadStatus)}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Selectionner un statut" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="assignedToId">Conseiller</Label>
            <Select
              value={assignedToId || "none"}
              onValueChange={(value) =>
                setAssignedToId(value === "none" ? "" : value)
              }
            >
              <SelectTrigger id="assignedToId">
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="vehicleId">ID vehicule d&apos;interet</Label>
            <Input
              id="vehicleId"
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              placeholder="Coller l'ID du vehicule (optionnel)"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <Separator />
      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/admin/crm/leads">Annuler</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {mode === "create" ? "Creer le lead" : "Enregistrer les modifications"}
        </Button>
      </div>
    </form>
  )
}
