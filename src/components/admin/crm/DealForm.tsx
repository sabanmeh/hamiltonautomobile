"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { createDeal, updateDeal } from "@/lib/actions/crm"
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
import { Loader2 } from "lucide-react"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Stage = {
  id: string
  name: string
  slug: string
  color: string
  sortOrder: number
  isClosed: boolean
  isWon: boolean
}

type Advisor = {
  id: string
  firstName: string
  lastName: string
}

type DealData = {
  id: string
  title: string
  value: unknown
  stageId: string
  clientId: string
  vehicleId: string | null
  advisorId: string
  offeredPrice: unknown
  finalPrice: unknown
  financingType: string | null
  financingDetails: string | null
  probability: number | null
  expectedCloseDate: Date | null
  lostReason: string | null
}

interface DealFormProps {
  mode: "create" | "edit"
  deal?: DealData
  stages: Stage[]
  advisors: Advisor[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DealForm({ mode, deal, stages, advisors }: DealFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [selectedStageId, setSelectedStageId] = useState(
    deal?.stageId ?? stages[0]?.id ?? ""
  )

  const selectedStage = stages.find((s) => s.id === selectedStageId)
  const showLostReason = selectedStage?.isClosed && !selectedStage?.isWon

  const [probability, setProbability] = useState(deal?.probability ?? 50)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      let result: { success: boolean; error?: string; data?: unknown }

      if (mode === "create") {
        result = await createDeal(
          Object.fromEntries(formData.entries()) as Record<string, unknown>
        )
      } else {
        result = await updateDeal(
          deal!.id,
          Object.fromEntries(formData.entries()) as Record<string, unknown>
        )
      }

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Affaire creee avec succes"
            : "Affaire mise a jour avec succes"
        )
        router.push("/admin/crm/pipeline")
      } else {
        toast.error(
          "error" in result
            ? (result.error as string)
            : "Une erreur est survenue"
        )
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* General information */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Informations generales
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="title">Titre *</Label>
            <Input
              id="title"
              name="title"
              required
              defaultValue={deal?.title ?? ""}
              placeholder="Ex: Vente Porsche 911 - M. Dupont"
            />
          </div>

          {/* Client ID */}
          <div className="space-y-2">
            <Label htmlFor="clientId">ID Client *</Label>
            <Input
              id="clientId"
              name="clientId"
              required
              defaultValue={deal?.clientId ?? ""}
              placeholder="ID du client"
            />
          </div>

          {/* Vehicle ID */}
          <div className="space-y-2">
            <Label htmlFor="vehicleId">ID Vehicule</Label>
            <Input
              id="vehicleId"
              name="vehicleId"
              defaultValue={deal?.vehicleId ?? ""}
              placeholder="ID du vehicule (optionnel)"
            />
          </div>

          {/* Stage */}
          <div className="space-y-2">
            <Label htmlFor="stageId">Etape du pipeline *</Label>
            <Select
              name="stageId"
              required
              value={selectedStageId}
              onValueChange={setSelectedStageId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selectionner une etape" />
              </SelectTrigger>
              <SelectContent>
                {stages.map((stage) => (
                  <SelectItem key={stage.id} value={stage.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      {stage.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Advisor */}
          <div className="space-y-2">
            <Label htmlFor="advisorId">Conseiller *</Label>
            <Select
              name="advisorId"
              required
              defaultValue={deal?.advisorId ?? ""}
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
        </div>
      </div>

      {/* Financial information */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Informations financieres
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Value */}
          <div className="space-y-2">
            <Label htmlFor="value">Valeur (CHF)</Label>
            <Input
              id="value"
              name="value"
              type="number"
              min="0"
              step="100"
              defaultValue={deal?.value ? String(Number(deal.value)) : ""}
              placeholder="0"
            />
          </div>

          {/* Offered Price */}
          <div className="space-y-2">
            <Label htmlFor="offeredPrice">Prix propose (CHF)</Label>
            <Input
              id="offeredPrice"
              name="offeredPrice"
              type="number"
              min="0"
              step="100"
              defaultValue={
                deal?.offeredPrice ? String(Number(deal.offeredPrice)) : ""
              }
              placeholder="0"
            />
          </div>

          {/* Final Price */}
          <div className="space-y-2">
            <Label htmlFor="finalPrice">Prix final (CHF)</Label>
            <Input
              id="finalPrice"
              name="finalPrice"
              type="number"
              min="0"
              step="100"
              defaultValue={
                deal?.finalPrice ? String(Number(deal.finalPrice)) : ""
              }
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Probability & Dates */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Probabilite et echeance
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Probability */}
          <div className="space-y-2">
            <Label htmlFor="probability">
              Probabilite de conclusion ({probability}%)
            </Label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                id="probability-slider"
                min="0"
                max="100"
                step="5"
                value={probability}
                onChange={(e) => setProbability(Number(e.target.value))}
                className="flex-1 h-2 rounded-full appearance-none bg-gray-200 accent-admin-primary"
              />
              <Input
                id="probability"
                name="probability"
                type="number"
                min="0"
                max="100"
                value={probability}
                onChange={(e) => setProbability(Number(e.target.value))}
                className="w-20"
              />
            </div>
            <div
              className={cn(
                "h-2 rounded-full mt-1",
                probability < 30
                  ? "bg-red-100"
                  : probability < 60
                    ? "bg-amber-100"
                    : "bg-green-100"
              )}
            >
              <div
                className={cn(
                  "h-2 rounded-full transition-all",
                  probability < 30
                    ? "bg-red-500"
                    : probability < 60
                      ? "bg-amber-500"
                      : "bg-green-500"
                )}
                style={{ width: `${probability}%` }}
              />
            </div>
          </div>

          {/* Expected Close Date */}
          <div className="space-y-2">
            <Label htmlFor="expectedCloseDate">Date de conclusion prevue</Label>
            <Input
              id="expectedCloseDate"
              name="expectedCloseDate"
              type="date"
              defaultValue={
                deal?.expectedCloseDate
                  ? new Date(deal.expectedCloseDate).toISOString().split("T")[0]
                  : ""
              }
            />
          </div>
        </div>
      </div>

      {/* Financing */}
      <div className="rounded-xl border border-admin-border bg-white p-6">
        <h2 className="text-lg font-semibold text-admin-text-primary mb-4">
          Financement
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Financing Type */}
          <div className="space-y-2">
            <Label htmlFor="financingType">Type de financement</Label>
            <Input
              id="financingType"
              name="financingType"
              defaultValue={deal?.financingType ?? ""}
              placeholder="Ex: Leasing, Credit, Comptant"
            />
          </div>

          {/* Financing Details */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="financingDetails">Details du financement</Label>
            <Textarea
              id="financingDetails"
              name="financingDetails"
              rows={3}
              defaultValue={deal?.financingDetails ?? ""}
              placeholder="Details supplementaires sur le financement..."
            />
          </div>
        </div>
      </div>

      {/* Lost Reason (conditional) */}
      {showLostReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <h2 className="text-lg font-semibold text-red-800 mb-4">
            Raison de la perte
          </h2>
          <div className="space-y-2">
            <Label htmlFor="lostReason" className="text-red-700">
              Pourquoi cette affaire a-t-elle ete perdue ?
            </Label>
            <Textarea
              id="lostReason"
              name="lostReason"
              rows={3}
              defaultValue={deal?.lostReason ?? ""}
              placeholder="Raison de la perte..."
            />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 border-t border-admin-border pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Annuler
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "create" ? "Creer l'affaire" : "Enregistrer les modifications"}
        </Button>
      </div>
    </form>
  )
}
