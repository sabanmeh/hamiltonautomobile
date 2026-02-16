"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  ArrowLeft,
  Pencil,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Shield,
  Clock,
  Target,
  Loader2,
} from "lucide-react"

import { cn, formatDate } from "@/lib/utils"
import { toggleUserActive, deleteUser } from "@/lib/actions/staff"
import { ConfirmDialog } from "@/components/admin/shared/ConfirmDialog"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface StaffDetailProps {
  user: {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
    isActive: boolean
    lastLoginAt: string | null
    createdAt: string
    role: {
      id: string
      name: string
      slug: string
      permissions: Array<{ module: string; action: string }>
    }
    _count: { assignedLeads: number; assignedDeals: number; tasks: number }
    tasks: Array<{
      id: string
      title: string
      status: string
      priority: string
      dueDate: string | null
    }>
    objectives: Array<{
      id: string
      title: string
      targetValue: string
      currentValue: string
      unit: string
      period: string
      endDate: string
    }>
  }
  roles: Array<{ id: string; name: string; slug: string }>
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: "A faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminee",
}

const TASK_PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-50 text-gray-700 border-gray-200",
  MEDIUM: "bg-blue-50 text-blue-700 border-blue-200",
  HIGH: "bg-amber-50 text-amber-700 border-amber-200",
  URGENT: "bg-red-50 text-red-700 border-red-200",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StaffDetail({ user }: StaffDetailProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const handleToggleActive = () => {
    startTransition(async () => {
      const result = await toggleUserActive(user.id)
      if (result.success) {
        toast.success(user.isActive ? "Compte desactive" : "Compte active")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    const result = await deleteUser(user.id)
    if (result.success) {
      toast.success("Employe desactive avec succes")
      router.push("/admin/equipe")
    } else {
      toast.error(result.error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/admin/equipe/nouveau?edit=${user.id}`}>
            <Pencil className="h-4 w-4" />
            Modifier
          </Link>
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleToggleActive}
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : user.isActive ? (
            <UserX className="h-4 w-4" />
          ) : (
            <UserCheck className="h-4 w-4" />
          )}
          {user.isActive ? "Desactiver" : "Activer"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="text-red-600 hover:text-red-600 hover:bg-red-50"
          onClick={() => setDeleteDialogOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Supprimer
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile card */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Profil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-admin-primary/10 flex items-center justify-center text-admin-primary font-semibold text-xl">
                  {user.firstName[0]}{user.lastName[0]}
                </div>
                <div>
                  <h3 className="text-lg font-medium text-admin-text-primary">
                    {user.firstName} {user.lastName}
                  </h3>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-xs",
                      user.isActive
                        ? "bg-green-50 text-green-700 border-green-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    )}
                  >
                    {user.isActive ? "Actif" : "Inactif"}
                  </Badge>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-admin-text-secondary" />
                  <span className="text-admin-text-primary">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-admin-text-secondary" />
                    <span className="text-admin-text-primary">{user.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-admin-text-secondary" />
                  <Badge variant="outline" className="text-xs">{user.role.name}</Badge>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-admin-text-secondary" />
                  <span className="text-admin-text-secondary">
                    Derniere connexion: {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Jamais"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="border-admin-border">
              <CardContent className="pt-6 text-center">
                <p className="text-2xl font-semibold text-admin-text-primary">
                  {user._count.assignedDeals}
                </p>
                <p className="text-xs text-admin-text-secondary mt-1">Deals</p>
              </CardContent>
            </Card>
            <Card className="border-admin-border">
              <CardContent className="pt-6 text-center">
                <p className="text-2xl font-semibold text-admin-text-primary">
                  {user._count.assignedLeads}
                </p>
                <p className="text-xs text-admin-text-secondary mt-1">Leads</p>
              </CardContent>
            </Card>
            <Card className="border-admin-border">
              <CardContent className="pt-6 text-center">
                <p className="text-2xl font-semibold text-admin-text-primary">
                  {user._count.tasks}
                </p>
                <p className="text-xs text-admin-text-secondary mt-1">Taches</p>
              </CardContent>
            </Card>
          </div>

          {/* Recent tasks */}
          {user.tasks.length > 0 && (
            <Card className="border-admin-border">
              <CardHeader>
                <CardTitle className="text-lg">Taches recentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {user.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-admin-border"
                    >
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={cn("text-xs", TASK_PRIORITY_COLORS[task.priority])}
                        >
                          {task.priority}
                        </Badge>
                        <span className={cn(
                          "text-sm",
                          task.status === "DONE" && "line-through text-admin-text-secondary"
                        )}>
                          {task.title}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {TASK_STATUS_LABELS[task.status] ?? task.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar — Objectives */}
        <div className="space-y-6">
          <Card className="border-admin-border">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-admin-text-secondary" />
                <CardTitle className="text-lg">Objectifs</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {user.objectives.length === 0 ? (
                <p className="text-sm text-admin-text-secondary italic">
                  Aucun objectif defini
                </p>
              ) : (
                <div className="space-y-4">
                  {user.objectives.map((obj) => {
                    const target = Number(obj.targetValue)
                    const current = Number(obj.currentValue)
                    const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0
                    return (
                      <div key={obj.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-admin-text-primary">
                            {obj.title}
                          </span>
                          <span className="text-xs text-admin-text-secondary">{pct}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-admin-primary rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-xs text-admin-text-secondary">
                          {current.toLocaleString()} / {target.toLocaleString()} {obj.unit} · {obj.period}
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Permissions */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Permissions</CardTitle>
            </CardHeader>
            <CardContent>
              {user.role.permissions.length === 0 ? (
                <p className="text-sm text-admin-text-secondary italic">
                  Aucune permission configuree
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {user.role.permissions.map((p, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {p.module}:{p.action}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Meta */}
          <Card className="border-admin-border">
            <CardContent className="pt-6 space-y-3">
              <div>
                <p className="text-xs text-admin-text-secondary">Date de creation</p>
                <p className="text-sm text-admin-text-primary">{formatDate(user.createdAt)}</p>
              </div>
              <Separator />
              <div>
                <p className="text-xs text-admin-text-secondary">ID</p>
                <p className="text-xs font-mono text-admin-text-secondary">{user.id}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Desactiver l'employe"
        description={`Etes-vous sur de vouloir desactiver le compte de ${user.firstName} ${user.lastName} ? L'employe ne pourra plus se connecter.`}
        onConfirm={handleDelete}
        confirmText="Desactiver"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  )
}
