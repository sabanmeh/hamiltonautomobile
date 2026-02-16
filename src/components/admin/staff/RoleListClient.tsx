"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Shield, Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"
import {
  createRole,
  updateRole,
  deleteRole,
  setRolePermissions,
} from "@/lib/actions/staff"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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

interface RoleListClientProps {
  roles: Array<{
    id: string
    name: string
    slug: string
    isSystem: boolean
    permissions: Array<{ id: string; module: string; action: string }>
    _count: { users: number }
  }>
  modules: {
    modules: string[]
    actions: string[]
  }
}

const MODULE_LABELS: Record<string, string> = {
  vehicles: "Vehicules",
  crm: "CRM",
  calendar: "Calendrier",
  documents: "Documents",
  staff: "Equipe",
  reports: "Rapports",
  finances: "Finances",
  emails: "Emails",
  settings: "Parametres",
}

const ACTION_LABELS: Record<string, string> = {
  view: "Voir",
  create: "Creer",
  edit: "Modifier",
  delete: "Supprimer",
  export: "Exporter",
  manage: "Gerer",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RoleListClient({ roles: initialRoles, modules }: RoleListClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(
    initialRoles[0]?.id ?? null
  )
  const [newRoleName, setNewRoleName] = useState("")
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [roleToDelete, setRoleToDelete] = useState<string | null>(null)

  const selectedRole = initialRoles.find((r) => r.id === selectedRoleId)

  const handleCreateRole = () => {
    if (!newRoleName.trim()) return
    startTransition(async () => {
      const result = await createRole({ name: newRoleName.trim() })
      if (result.success) {
        toast.success("Role cree avec succes")
        setNewRoleName("")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleUpdateRole = (id: string) => {
    if (!editingName.trim()) return
    startTransition(async () => {
      const result = await updateRole(id, { name: editingName.trim() })
      if (result.success) {
        toast.success("Role mis a jour")
        setEditingRoleId(null)
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDeleteRole = async () => {
    if (!roleToDelete) return
    const result = await deleteRole(roleToDelete)
    if (result.success) {
      toast.success("Role supprime")
      if (selectedRoleId === roleToDelete) setSelectedRoleId(null)
      setRoleToDelete(null)
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  const hasPermission = (module: string, action: string) => {
    if (!selectedRole) return false
    return selectedRole.permissions.some(
      (p) => p.module === module && p.action === action
    )
  }

  const handleTogglePermission = (module: string, action: string) => {
    if (!selectedRole || selectedRole.slug === "super-admin") return

    const current = selectedRole.permissions
    let newPermissions: Array<{ module: string; action: string }>

    if (hasPermission(module, action)) {
      newPermissions = current
        .filter((p) => !(p.module === module && p.action === action))
        .map((p) => ({ module: p.module, action: p.action }))
    } else {
      newPermissions = [
        ...current.map((p) => ({ module: p.module, action: p.action })),
        { module, action },
      ]
    }

    startTransition(async () => {
      const result = await setRolePermissions({
        roleId: selectedRole.id,
        permissions: newPermissions,
      })
      if (result.success) {
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Roles list */}
      <div className="space-y-4">
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Roles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {initialRoles.map((role) => (
              <div
                key={role.id}
                className={cn(
                  "flex items-center justify-between p-2 rounded-lg border cursor-pointer transition-colors",
                  selectedRoleId === role.id
                    ? "border-admin-primary bg-blue-50/50"
                    : "border-transparent hover:bg-gray-50"
                )}
                onClick={() => setSelectedRoleId(role.id)}
              >
                {editingRoleId === role.id ? (
                  <div className="flex items-center gap-1 flex-1">
                    <Input
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="h-7 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdateRole(role.id)
                        if (e.key === "Escape") setEditingRoleId(null)
                      }}
                      autoFocus
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleUpdateRole(role.id)
                      }}
                    >
                      OK
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-admin-text-primary">
                        {role.name}
                      </span>
                      {role.isSystem && (
                        <Badge variant="outline" className="text-[10px]">
                          Systeme
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-admin-text-secondary">
                        {role._count.users}
                      </span>
                      {!role.isSystem && (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingRoleId(role.id)
                              setEditingName(role.name)
                            }}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-600"
                            onClick={(e) => {
                              e.stopPropagation()
                              setRoleToDelete(role.id)
                              setDeleteDialogOpen(true)
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            ))}

            {/* Add new role */}
            <div className="flex items-center gap-2 pt-2 border-t border-admin-border">
              <Input
                placeholder="Nouveau role..."
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="h-8 text-sm"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateRole()
                }}
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8"
                onClick={handleCreateRole}
                disabled={isPending || !newRoleName.trim()}
              >
                {isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Plus className="h-3 w-3" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Permission matrix */}
      <div className="lg:col-span-3">
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-lg">
              Permissions
              {selectedRole && (
                <span className="text-admin-text-secondary font-normal ml-2">
                  — {selectedRole.name}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedRole ? (
              <p className="text-sm text-admin-text-secondary italic">
                Selectionnez un role pour voir les permissions
              </p>
            ) : selectedRole.slug === "super-admin" ? (
              <p className="text-sm text-admin-text-secondary italic">
                Le Super Admin a toutes les permissions par defaut et ne peut pas etre modifie.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-admin-border">
                      <th className="text-left py-2 px-3 font-medium text-admin-text-secondary">
                        Module
                      </th>
                      {modules.actions.map((action) => (
                        <th
                          key={action}
                          className="text-center py-2 px-3 font-medium text-admin-text-secondary"
                        >
                          {ACTION_LABELS[action] ?? action}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {modules.modules.map((mod) => (
                      <tr key={mod} className="border-b border-admin-border last:border-0">
                        <td className="py-2 px-3 font-medium text-admin-text-primary">
                          {MODULE_LABELS[mod] ?? mod}
                        </td>
                        {modules.actions.map((action) => (
                          <td key={action} className="text-center py-2 px-3">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-gray-300 text-admin-primary"
                              checked={hasPermission(mod, action)}
                              onChange={() => handleTogglePermission(mod, action)}
                              disabled={isPending}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete dialog */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer le role"
        description="Etes-vous sur de vouloir supprimer ce role ? Cette action est irreversible."
        onConfirm={handleDeleteRole}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  )
}
