"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, X, Pencil, Loader2 } from "lucide-react"

import { createTag, updateTag, deleteTag } from "@/lib/actions/settings"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"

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

interface Tag {
  id: string
  name: string
  color: string
}

interface TagsEditorProps {
  tags: Tag[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TagsEditor({ tags }: TagsEditorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null)

  const [name, setName] = useState("")
  const [color, setColor] = useState("#6B7280")

  const resetForm = () => {
    setName("")
    setColor("#6B7280")
    setShowForm(false)
    setEditingId(null)
  }

  const startEdit = (tag: Tag) => {
    setEditingId(tag.id)
    setName(tag.name)
    setColor(tag.color)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!name.trim()) return
    startTransition(async () => {
      const data = { name: name.trim(), color }
      const result = editingId
        ? await updateTag(editingId, data)
        : await createTag(data)
      if (result.success) {
        toast.success(editingId ? "Tag mis a jour" : "Tag cree")
        resetForm()
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    if (!tagToDelete) return
    const result = await deleteTag(tagToDelete.id)
    if (result.success) {
      toast.success("Tag supprime")
      setTagToDelete(null)
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Card className="border-admin-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Tags</CardTitle>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom du tag"
                  onKeyDown={(e) => { if (e.key === "Enter") handleSubmit() }}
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
                  <Input value={color} onChange={(e) => setColor(e.target.value)} className="flex-1" />
                </div>
              </div>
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

        {tags.length === 0 ? (
          <p className="text-sm text-admin-text-secondary italic py-4">
            Aucun tag configure
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-admin-border text-sm"
                style={{ backgroundColor: `${tag.color}15`, borderColor: `${tag.color}40` }}
              >
                <div
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                <span className="text-admin-text-primary">{tag.name}</span>
                <button
                  className="opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                  onClick={() => startEdit(tag)}
                >
                  <Pencil className="h-3 w-3 text-admin-text-secondary hover:text-admin-text-primary" />
                </button>
                <button
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => { setTagToDelete(tag); setDeleteDialogOpen(true) }}
                >
                  <X className="h-3 w-3 text-admin-text-secondary hover:text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le tag"
        description={`Etes-vous sur de vouloir supprimer le tag "${tagToDelete?.name}" ?`}
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </Card>
  )
}
