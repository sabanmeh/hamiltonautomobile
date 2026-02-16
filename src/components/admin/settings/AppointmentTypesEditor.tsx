"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  createAppointmentType,
  updateAppointmentType,
  deleteAppointmentType,
} from "@/lib/actions/settings"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AppType {
  id: string
  name: string
  slug: string
  color: string
  duration: number
  isActive: boolean
}

interface AppointmentTypesEditorProps {
  types: AppType[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AppointmentTypesEditor({ types }: AppointmentTypesEditorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [typeToDelete, setTypeToDelete] = useState<AppType | null>(null)

  const [name, setName] = useState("")
  const [color, setColor] = useState("#2563EB")
  const [duration, setDuration] = useState(60)
  const [isActive, setIsActive] = useState(true)

  const resetForm = () => {
    setName("")
    setColor("#2563EB")
    setDuration(60)
    setIsActive(true)
    setShowForm(false)
    setEditingId(null)
  }

  const startEdit = (t: AppType) => {
    setEditingId(t.id)
    setName(t.name)
    setColor(t.color)
    setDuration(t.duration)
    setIsActive(t.isActive)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!name.trim()) return
    startTransition(async () => {
      const data = { name: name.trim(), color, duration, isActive }
      const result = editingId
        ? await updateAppointmentType(editingId, data)
        : await createAppointmentType(data)
      if (result.success) {
        toast.success(editingId ? "Type mis a jour" : "Type cree")
        resetForm()
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    if (!typeToDelete) return
    const result = await deleteAppointmentType(typeToDelete.id)
    if (result.success) {
      toast.success("Type supprime")
      setTypeToDelete(null)
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Card className="border-admin-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Types de rendez-vous</CardTitle>
        {!showForm && (
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            Ajouter
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <div className="p-4 border border-admin-border rounded-lg space-y-4 bg-gray-50/50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom du type" />
              </div>
              <div className="space-y-2">
                <Label>Couleur</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-9 w-12 rounded border border-admin-border cursor-pointer"
                  />
                  <Input value={color} onChange={(e) => setColor(e.target.value)} className="flex-1" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Duree (minutes)</Label>
                <Input
                  type="number"
                  min={15}
                  step={15}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="type-active"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="type-active" className="cursor-pointer">Actif</Label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>Annuler</Button>
              <Button size="sm" onClick={handleSubmit} disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? "Enregistrer" : "Ajouter"}
              </Button>
            </div>
          </div>
        )}

        {types.length === 0 ? (
          <p className="text-sm text-admin-text-secondary italic py-4">
            Aucun type configure
          </p>
        ) : (
          <div className="space-y-2">
            {types.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between p-3 border border-admin-border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="h-4 w-4 rounded-full border border-gray-200"
                    style={{ backgroundColor: t.color }}
                  />
                  <span className="text-sm font-medium text-admin-text-primary">{t.name}</span>
                  <span className="text-xs text-admin-text-secondary">{t.duration} min</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px]",
                      t.isActive
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-gray-50 text-gray-500 border-gray-200"
                    )}
                  >
                    {t.isActive ? "Actif" : "Inactif"}
                  </Badge>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => startEdit(t)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
                    onClick={() => { setTypeToDelete(t); setDeleteDialogOpen(true) }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le type"
        description={`Etes-vous sur de vouloir supprimer le type "${typeToDelete?.name}" ?`}
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </Card>
  )
}
