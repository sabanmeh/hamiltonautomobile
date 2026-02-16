"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Loader2, GripVertical } from "lucide-react"

import {
  createPipelineStage,
  updatePipelineStage,
  deletePipelineStage,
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

interface Stage {
  id: string
  name: string
  slug: string
  color: string
  sortOrder: number
  isDefault: boolean
  isClosed: boolean
  isWon: boolean
  _count: { deals: number }
}

interface PipelineStagesEditorProps {
  stages: Stage[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PipelineStagesEditor({ stages }: PipelineStagesEditorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [stageToDelete, setStageToDelete] = useState<Stage | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [color, setColor] = useState("#6B7280")
  const [isDefault, setIsDefault] = useState(false)
  const [isClosed, setIsClosed] = useState(false)
  const [isWon, setIsWon] = useState(false)

  const resetForm = () => {
    setName("")
    setColor("#6B7280")
    setIsDefault(false)
    setIsClosed(false)
    setIsWon(false)
    setShowForm(false)
    setEditingId(null)
  }

  const startEdit = (stage: Stage) => {
    setEditingId(stage.id)
    setName(stage.name)
    setColor(stage.color)
    setIsDefault(stage.isDefault)
    setIsClosed(stage.isClosed)
    setIsWon(stage.isWon)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!name.trim()) return

    const data = { name: name.trim(), color, isDefault, isClosed, isWon, sortOrder: stages.length }

    startTransition(async () => {
      const result = editingId
        ? await updatePipelineStage(editingId, data)
        : await createPipelineStage(data)
      if (result.success) {
        toast.success(editingId ? "Etape mise a jour" : "Etape creee")
        resetForm()
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    if (!stageToDelete) return
    const result = await deletePipelineStage(stageToDelete.id)
    if (result.success) {
      toast.success("Etape supprimee")
      setStageToDelete(null)
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Card className="border-admin-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Etapes du pipeline</CardTitle>
        {!showForm && (
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            Ajouter
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Form */}
        {showForm && (
          <div className="p-4 border border-admin-border rounded-lg space-y-4 bg-gray-50/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom de l'etape"
                />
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
                  <Input
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Par defaut
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isClosed}
                  onChange={(e) => setIsClosed(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Fermee
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isWon}
                  onChange={(e) => setIsWon(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                Gagnee
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={resetForm}>
                Annuler
              </Button>
              <Button size="sm" onClick={handleSubmit} disabled={isPending}>
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingId ? "Enregistrer" : "Ajouter"}
              </Button>
            </div>
          </div>
        )}

        {/* List */}
        {stages.length === 0 ? (
          <p className="text-sm text-admin-text-secondary italic py-4">
            Aucune etape configuree
          </p>
        ) : (
          <div className="space-y-2">
            {stages.map((stage) => (
              <div
                key={stage.id}
                className="flex items-center justify-between p-3 border border-admin-border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-admin-text-secondary" />
                  <div
                    className="h-4 w-4 rounded-full border border-gray-200"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-sm font-medium text-admin-text-primary">
                    {stage.name}
                  </span>
                  {stage.isDefault && (
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
                      Defaut
                    </Badge>
                  )}
                  {stage.isClosed && (
                    <Badge variant="outline" className="text-[10px] bg-gray-50 text-gray-700 border-gray-200">
                      Fermee
                    </Badge>
                  )}
                  {stage.isWon && (
                    <Badge variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
                      Gagnee
                    </Badge>
                  )}
                  <span className="text-xs text-admin-text-secondary">
                    {stage._count.deals} deal(s)
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0"
                    onClick={() => startEdit(stage)}
                  >
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
                    onClick={() => {
                      setStageToDelete(stage)
                      setDeleteDialogOpen(true)
                    }}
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
        title="Supprimer l'etape"
        description={
          stageToDelete?._count.deals
            ? `Impossible de supprimer "${stageToDelete.name}" car ${stageToDelete._count.deals} deal(s) y sont attaches.`
            : `Etes-vous sur de vouloir supprimer l'etape "${stageToDelete?.name}" ?`
        }
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </Card>
  )
}
