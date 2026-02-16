"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Loader2, ArrowLeft, Save } from "lucide-react"

import { SWISS_CANTONS, VEHICLE_BRANDS } from "@/lib/constants"
import { createClient, updateClient } from "@/lib/actions/crm"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { TagInput } from "@/components/admin/vehicles/TagInput"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ClientFormProps {
  mode: "create" | "edit"
  client?: Record<string, unknown>
}

const LANGUAGE_OPTIONS = [
  { value: "fr", label: "Francais" },
  { value: "de", label: "Allemand" },
  { value: "en", label: "Anglais" },
  { value: "it", label: "Italien" },
  { value: "pt", label: "Portugais" },
] as const

const SOURCE_OPTIONS = [
  { value: "WEBSITE", label: "Site web" },
  { value: "PHONE", label: "Telephone" },
  { value: "WALKIN", label: "Visite" },
  { value: "REFERRAL", label: "Recommandation" },
  { value: "AUTOSCOUT", label: "AutoScout24" },
  { value: "OTHER", label: "Autre" },
] as const

const FINANCING_OPTIONS = [
  { value: "CASH", label: "Comptant" },
  { value: "LEASING", label: "Leasing" },
  { value: "CREDIT", label: "Credit" },
  { value: "OTHER", label: "Autre" },
] as const

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toDateString(value: unknown): string {
  if (!value) return ""
  if (value instanceof Date) return value.toISOString().split("T")[0]
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
    try {
      return new Date(value).toISOString().split("T")[0]
    } catch {
      return ""
    }
  }
  return ""
}

function buildInitialFormData(
  client?: Record<string, unknown>
): Record<string, unknown> {
  if (!client) {
    return {
      type: "INDIVIDUAL",
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      companyName: "",
      companyVat: "",
      email: "",
      phone: "",
      mobile: "",
      address: "",
      city: "",
      postalCode: "",
      canton: "",
      country: "Suisse",
      source: "",
      preferredLanguage: "fr",
      budget: "",
      preferredBrands: [],
      financingPreference: "",
      notes: "",
    }
  }

  const d = client
  return {
    type: d.type ?? "INDIVIDUAL",
    firstName: d.firstName ?? "",
    lastName: d.lastName ?? "",
    dateOfBirth: toDateString(d.dateOfBirth),
    companyName: d.companyName ?? "",
    companyVat: d.companyVat ?? "",
    email: d.email ?? "",
    phone: d.phone ?? "",
    mobile: d.mobile ?? "",
    address: d.address ?? "",
    city: d.city ?? "",
    postalCode: d.postalCode ?? "",
    canton: d.canton ?? "",
    country: d.country ?? "Suisse",
    source: d.source ?? "",
    preferredLanguage: d.preferredLanguage ?? "fr",
    budget: d.budget != null ? String(d.budget) : "",
    preferredBrands: Array.isArray(d.preferredBrands)
      ? d.preferredBrands
      : [],
    financingPreference: d.financingPreference ?? "",
    notes: d.notes ?? "",
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ClientForm({ mode, client }: ClientFormProps) {
  const router = useRouter()
  const [formData, setFormData] = useState<Record<string, unknown>>(() =>
    buildInitialFormData(client)
  )
  const [isSubmitting, setIsSubmitting] = useState(false)

  // --- Generic change handlers (VehicleForm pattern) ---

  const handleChange = useCallback(
    (field: string) =>
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData((prev) => ({ ...prev, [field]: e.target.value }))
      },
    []
  )

  const handleSelectChange = useCallback(
    (field: string) => (value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }))
    },
    []
  )

  const handleTagChange = useCallback(
    (field: string) => (tags: string[]) => {
      setFormData((prev) => ({ ...prev, [field]: tags }))
    },
    []
  )

  // --- Type-dependent visibility ---
  const isIndividual = formData.type === "INDIVIDUAL"
  const isCompany = formData.type === "COMPANY"

  // --- Validation ---
  const isRequiredFilled = (() => {
    if (isIndividual) {
      return (
        String(formData.firstName).trim() !== "" &&
        String(formData.lastName).trim() !== ""
      )
    }
    return String(formData.companyName).trim() !== ""
  })()

  // --- Submit handler ---

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isRequiredFilled) {
      toast.error("Veuillez remplir tous les champs obligatoires.")
      return
    }

    setIsSubmitting(true)

    try {
      const payload: Record<string, unknown> = { ...formData }

      // Clean empty optional fields
      const optionalFields = ["dateOfBirth", "budget", "source", "financingPreference", "canton"]
      for (const field of optionalFields) {
        if (payload[field] === "" || payload[field] === undefined) {
          delete payload[field]
        }
      }

      // Remove irrelevant fields based on type
      if (isIndividual) {
        delete payload.companyName
        delete payload.companyVat
      } else {
        delete payload.firstName
        delete payload.lastName
        delete payload.dateOfBirth
      }

      let result: { success: boolean; error?: string; data?: unknown }

      if (mode === "create") {
        result = await createClient(payload)
      } else {
        const clientId = client?.id as string
        result = await updateClient(clientId, payload)
      }

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Client cree avec succes."
            : "Client mis a jour avec succes."
        )
        const redirectId =
          mode === "create"
            ? (result.data as Record<string, unknown>)?.id
            : client?.id
        router.push(`/admin/crm/clients/${redirectId}`)
      } else {
        toast.error(result.error ?? "Une erreur est survenue.")
      }
    } catch {
      toast.error("Une erreur inattendue est survenue.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // --- Required mark ---

  function RequiredMark() {
    return <span className="text-red-500">*</span>
  }

  return (
    <form onSubmit={handleSubmit}>
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto flex-nowrap mb-6">
          <TabsTrigger value="personal">Informations personnelles</TabsTrigger>
          <TabsTrigger value="contact">Coordonnees</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        {/* ================================================================ */}
        {/* TAB 1: Informations personnelles                                 */}
        {/* ================================================================ */}
        <TabsContent value="personal" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="type">
                Type de client <RequiredMark />
              </Label>
              <Select
                value={String(formData.type)}
                onValueChange={handleSelectChange("type")}
              >
                <SelectTrigger id="type">
                  <SelectValue placeholder="Selectionner un type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INDIVIDUAL">Particulier</SelectItem>
                  <SelectItem value="COMPANY">Entreprise</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Spacer for grid alignment */}
            <div />

            {/* Individual fields */}
            {isIndividual && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="firstName">
                    Prenom <RequiredMark />
                  </Label>
                  <Input
                    id="firstName"
                    value={String(formData.firstName)}
                    onChange={handleChange("firstName")}
                    placeholder="Ex: Jean"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName">
                    Nom <RequiredMark />
                  </Label>
                  <Input
                    id="lastName"
                    value={String(formData.lastName)}
                    onChange={handleChange("lastName")}
                    placeholder="Ex: Dupont"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date de naissance</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={String(formData.dateOfBirth)}
                    onChange={handleChange("dateOfBirth")}
                  />
                </div>
              </>
            )}

            {/* Company fields */}
            {isCompany && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="companyName">
                    Raison sociale <RequiredMark />
                  </Label>
                  <Input
                    id="companyName"
                    value={String(formData.companyName)}
                    onChange={handleChange("companyName")}
                    placeholder="Ex: Dupont SA"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyVat">Numero TVA</Label>
                  <Input
                    id="companyVat"
                    value={String(formData.companyVat)}
                    onChange={handleChange("companyVat")}
                    placeholder="Ex: CHE-123.456.789"
                  />
                </div>
              </>
            )}
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 2: Coordonnees                                               */}
        {/* ================================================================ */}
        <TabsContent value="contact" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={String(formData.email)}
                onChange={handleChange("email")}
                placeholder="jean.dupont@email.ch"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telephone</Label>
              <Input
                id="phone"
                type="tel"
                value={String(formData.phone)}
                onChange={handleChange("phone")}
                placeholder="+41 22 123 45 67"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile">Mobile</Label>
              <Input
                id="mobile"
                type="tel"
                value={String(formData.mobile)}
                onChange={handleChange("mobile")}
                placeholder="+41 79 123 45 67"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="address">Adresse</Label>
              <Input
                id="address"
                value={String(formData.address)}
                onChange={handleChange("address")}
                placeholder="Rue de la Gare 12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                value={String(formData.city)}
                onChange={handleChange("city")}
                placeholder="Geneve"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="postalCode">Code postal</Label>
              <Input
                id="postalCode"
                value={String(formData.postalCode)}
                onChange={handleChange("postalCode")}
                placeholder="1201"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="canton">Canton</Label>
              <Select
                value={String(formData.canton) || "none"}
                onValueChange={(value) =>
                  handleSelectChange("canton")(value === "none" ? "" : value)
                }
              >
                <SelectTrigger id="canton">
                  <SelectValue placeholder="Selectionner un canton" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Aucun --</SelectItem>
                  {SWISS_CANTONS.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Pays</Label>
              <Input
                id="country"
                value={String(formData.country)}
                onChange={handleChange("country")}
                placeholder="Suisse"
              />
            </div>
          </div>
        </TabsContent>

        {/* ================================================================ */}
        {/* TAB 3: Preferences                                               */}
        {/* ================================================================ */}
        <TabsContent value="preferences" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select
                value={String(formData.source) || "none"}
                onValueChange={(value) =>
                  handleSelectChange("source")(value === "none" ? "" : value)
                }
              >
                <SelectTrigger id="source">
                  <SelectValue placeholder="Selectionner une source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Aucune --</SelectItem>
                  {SOURCE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredLanguage">Langue preferee</Label>
              <Select
                value={String(formData.preferredLanguage)}
                onValueChange={handleSelectChange("preferredLanguage")}
              >
                <SelectTrigger id="preferredLanguage">
                  <SelectValue placeholder="Selectionner une langue" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">Budget (CHF)</Label>
              <Input
                id="budget"
                type="number"
                value={String(formData.budget)}
                onChange={handleChange("budget")}
                placeholder="Ex: 50000"
                min={0}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="financingPreference">Preference de financement</Label>
              <Select
                value={String(formData.financingPreference) || "none"}
                onValueChange={(value) =>
                  handleSelectChange("financingPreference")(
                    value === "none" ? "" : value
                  )
                }
              >
                <SelectTrigger id="financingPreference">
                  <SelectValue placeholder="Selectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Aucune --</SelectItem>
                  {FINANCING_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label>Marques preferees</Label>
              <TagInput
                value={formData.preferredBrands as string[]}
                onChange={handleTagChange("preferredBrands")}
                placeholder="Ajouter une marque et appuyer Entree..."
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="notes">Notes internes</Label>
              <Textarea
                id="notes"
                rows={4}
                value={String(formData.notes)}
                onChange={handleChange("notes")}
                placeholder="Notes internes sur le client..."
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* ================================================================ */}
      {/* FORM FOOTER                                                       */}
      {/* ================================================================ */}
      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-admin-border bg-white py-4 mt-8 -mx-6 px-6">
        <Button type="button" variant="outline" asChild>
          <Link href="/admin/crm/clients">
            <ArrowLeft className="h-4 w-4" />
            Annuler
          </Link>
        </Button>
        <Button type="submit" disabled={isSubmitting || !isRequiredFilled}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Enregistrement...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === "create"
                ? "Creer le client"
                : "Enregistrer les modifications"}
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
