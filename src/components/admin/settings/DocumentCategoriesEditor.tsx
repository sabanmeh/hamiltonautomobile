"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react"

import {
  createDocumentCategory,
  updateDocumentCategory,
  deleteDocumentCategory,
} from "@/lib/actions/settings"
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

interface Category {
  id: string
  name: string
  slug: string
  sortOrder: number
  _count: { documents: number }
}

interface DocumentCategoriesEditorProps {
  categories: Category[]
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DocumentCategoriesEditor({ categories }: DocumentCategoriesEditorProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [catToDelete, setCatToDelete] = useState<Category | null>(null)

  const [name, setName] = useState("")

  const resetForm = () => {
    setName("")
    setShowForm(false)
    setEditingId(null)
  }

  const startEdit = (cat: Category) => {
    setEditingId(cat.id)
    setName(cat.name)
    setShowForm(true)
  }

  const handleSubmit = () => {
    if (!name.trim()) return
    startTransition(async () => {
      const data = { name: name.trim(), sortOrder: categories.length }
      const result = editingId
        ? await updateDocumentCategory(editingId, data)
        : await createDocumentCategory(data)
      if (result.success) {
        toast.success(editingId ? "Categorie mise a jour" : "Categorie creee")
        resetForm()
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    if (!catToDelete) return
    const result = await deleteDocumentCategory(catToDelete.id)
    if (result.success) {
      toast.success("Categorie supprimee")
      setCatToDelete(null)
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  return (
    <Card className="border-admin-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Categories de documents</CardTitle>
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
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nom de la categorie"
                onKeyDown={(e) => { if (e.key === "Enter") handleSubmit() }}
              />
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

        {categories.length === 0 ? (
          <p className="text-sm text-admin-text-secondary italic py-4">
            Aucune categorie configuree
          </p>
        ) : (
          <div className="space-y-2">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-3 border border-admin-border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-admin-text-primary">{cat.name}</span>
                  <span className="text-xs text-admin-text-secondary">
                    {cat._count.documents} document(s)
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => startEdit(cat)}>
                    <Pencil className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 text-red-500 hover:text-red-600"
                    onClick={() => { setCatToDelete(cat); setDeleteDialogOpen(true) }}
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
        title="Supprimer la categorie"
        description={
          catToDelete && catToDelete._count.documents > 0
            ? `Impossible de supprimer "${catToDelete.name}" car ${catToDelete._count.documents} document(s) y sont attaches.`
            : `Etes-vous sur de vouloir supprimer la categorie "${catToDelete?.name}" ?`
        }
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </Card>
  )
}
