"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2, Save } from "lucide-react"

import { updateGarageInfo } from "@/lib/actions/settings"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface GarageInfoFormProps {
  settings: Record<string, string>
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function GarageInfoForm({ settings }: GarageInfoFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [form, setForm] = useState({
    garageName: settings.garageName ?? "Hamilton Automobile AG",
    garageAddress: settings.garageAddress ?? "",
    garageCity: settings.garageCity ?? "Rennaz",
    garagePostalCode: settings.garagePostalCode ?? "",
    garageCountry: settings.garageCountry ?? "Suisse",
    garagePhone: settings.garagePhone ?? "",
    garageEmail: settings.garageEmail ?? "",
    garageWebsite: settings.garageWebsite ?? "",
    garageHoursMonFri: settings.garageHoursMonFri ?? "08:00 - 18:00",
    garageHoursSat: settings.garageHoursSat ?? "09:00 - 16:00",
    garageHoursSun: settings.garageHoursSun ?? "Ferme",
  })

  const updateField = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const result = await updateGarageInfo(form)
      if (result.success) {
        toast.success("Informations du garage enregistrees")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-lg">Informations du garage</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="garageName">Nom du garage</Label>
              <Input
                id="garageName"
                value={form.garageName}
                onChange={(e) => updateField("garageName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="garageWebsite">Site web</Label>
              <Input
                id="garageWebsite"
                value={form.garageWebsite}
                onChange={(e) => updateField("garageWebsite", e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="garageAddress">Adresse</Label>
              <Input
                id="garageAddress"
                value={form.garageAddress}
                onChange={(e) => updateField("garageAddress", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="garagePostalCode">Code postal</Label>
                <Input
                  id="garagePostalCode"
                  value={form.garagePostalCode}
                  onChange={(e) => updateField("garagePostalCode", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="garageCity">Ville</Label>
                <Input
                  id="garageCity"
                  value={form.garageCity}
                  onChange={(e) => updateField("garageCity", e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="garageCountry">Pays</Label>
              <Input
                id="garageCountry"
                value={form.garageCountry}
                onChange={(e) => updateField("garageCountry", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="garagePhone">Telephone</Label>
              <Input
                id="garagePhone"
                value={form.garagePhone}
                onChange={(e) => updateField("garagePhone", e.target.value)}
                placeholder="+41 XX XXX XX XX"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="garageEmail">Email</Label>
              <Input
                id="garageEmail"
                type="email"
                value={form.garageEmail}
                onChange={(e) => updateField("garageEmail", e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-admin-border">
            <h4 className="text-sm font-medium text-admin-text-primary mb-4">Horaires d&apos;ouverture</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="garageHoursMonFri">Lundi - Vendredi</Label>
                <Input
                  id="garageHoursMonFri"
                  value={form.garageHoursMonFri}
                  onChange={(e) => updateField("garageHoursMonFri", e.target.value)}
                  placeholder="08:00 - 18:00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="garageHoursSat">Samedi</Label>
                <Input
                  id="garageHoursSat"
                  value={form.garageHoursSat}
                  onChange={(e) => updateField("garageHoursSat", e.target.value)}
                  placeholder="09:00 - 16:00"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="garageHoursSun">Dimanche</Label>
                <Input
                  id="garageHoursSun"
                  value={form.garageHoursSun}
                  onChange={(e) => updateField("garageHoursSun", e.target.value)}
                  placeholder="Ferme"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Enregistrer
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
