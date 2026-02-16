"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  ArrowLeft,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Calendar,
  User,
  Clock,
  Loader2,
} from "lucide-react"

import { cn, formatDate } from "@/lib/utils"
import { deleteTask, toggleTaskStatus, updateTask } from "@/lib/actions/calendar"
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

interface TaskDetailProps {
  task: {
    id: string
    title: string
    description: string | null
    priority: string
    status: string
    dueDate: string | null
    completedAt: string | null
    assignee: { id: string; firstName: string; lastName: string }
    createdBy: { id: string; firstName: string; lastName: string }
    relatedEntityType: string | null
    relatedEntityId: string | null
    createdAt: string
    updatedAt: string
  }
  advisors: Array<{ id: string; firstName: string; lastName: string }>
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const PRIORITY_LABELS: Record<string, string> = {
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
  URGENT: "Urgente",
}

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-50 text-gray-700 border-gray-200",
  MEDIUM: "bg-blue-50 text-blue-700 border-blue-200",
  HIGH: "bg-amber-50 text-amber-700 border-amber-200",
  URGENT: "bg-red-50 text-red-700 border-red-200",
}

const STATUS_LABELS: Record<string, string> = {
  TODO: "A faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminee",
}

const STATUS_COLORS: Record<string, string> = {
  TODO: "bg-gray-50 text-gray-700 border-gray-200",
  IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200",
  DONE: "bg-green-50 text-green-700 border-green-200",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TaskDetail({ task, advisors }: TaskDetailProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const isDone = task.status === "DONE"
  const isOverdue =
    task.dueDate &&
    task.status !== "DONE" &&
    new Date(task.dueDate) < new Date()

  const handleToggle = () => {
    startTransition(async () => {
      const result = await toggleTaskStatus(task.id)
      if (result.success) {
        toast.success(isDone ? "Tache rouverte" : "Tache terminee")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  const handleDelete = async () => {
    const result = await deleteTask(task.id)
    if (result.success) {
      toast.success("Tache supprimee avec succes")
      router.push("/admin/equipe/taches")
    } else {
      toast.error(result.error)
    }
  }

  const handleStatusChange = (newStatus: string) => {
    startTransition(async () => {
      const result = await updateTask(task.id, { status: newStatus })
      if (result.success) {
        toast.success("Statut mis a jour")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="outline" size="sm" asChild>
        <Link href="/admin/equipe/taches">
          <ArrowLeft className="h-4 w-4" />
          Retour aux taches
        </Link>
      </Button>

      {/* Header with actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className={cn(
              "text-2xl font-semibold text-admin-text-primary",
              isDone && "line-through text-admin-text-secondary"
            )}
          >
            {task.title}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge
              variant="outline"
              className={cn("text-xs", PRIORITY_COLORS[task.priority])}
            >
              {PRIORITY_LABELS[task.priority] ?? task.priority}
            </Badge>
            <Badge
              variant="outline"
              className={cn("text-xs", STATUS_COLORS[task.status])}
            >
              {STATUS_LABELS[task.status] ?? task.status}
            </Badge>
            {isOverdue && (
              <Badge variant="destructive" className="text-xs">
                En retard
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToggle}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isDone ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            {isDone ? "Rouvrir" : "Terminer"}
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Description</CardTitle>
            </CardHeader>
            <CardContent>
              {task.description ? (
                <p className="text-sm text-admin-text-primary whitespace-pre-wrap">
                  {task.description}
                </p>
              ) : (
                <p className="text-sm text-admin-text-secondary italic">
                  Aucune description
                </p>
              )}
            </CardContent>
          </Card>

          {/* Quick status change */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Changer le statut</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={task.status}
                onValueChange={handleStatusChange}
                disabled={isPending}
              >
                <SelectTrigger className="w-full max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">A faire</SelectItem>
                  <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  <SelectItem value="DONE">Terminee</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details */}
          <Card className="border-admin-border">
            <CardHeader>
              <CardTitle className="text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-admin-text-secondary">Priorite</p>
                <Badge
                  variant="outline"
                  className={cn("text-xs", PRIORITY_COLORS[task.priority])}
                >
                  {PRIORITY_LABELS[task.priority] ?? task.priority}
                </Badge>
              </div>

              <Separator />

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-admin-text-secondary">
                  <User className="h-3 w-3" />
                  Responsable
                </div>
                <p className="text-sm font-medium text-admin-text-primary">
                  {task.assignee.firstName} {task.assignee.lastName}
                </p>
              </div>

              <Separator />

              {task.dueDate && (
                <>
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-admin-text-secondary">
                      <Calendar className="h-3 w-3" />
                      Echeance
                    </div>
                    <p
                      className={cn(
                        "text-sm font-medium",
                        isOverdue
                          ? "text-red-600"
                          : "text-admin-text-primary"
                      )}
                    >
                      {formatDate(task.dueDate)}
                      {isOverdue && " (en retard)"}
                    </p>
                  </div>
                  <Separator />
                </>
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-admin-text-secondary">
                  <User className="h-3 w-3" />
                  Cree par
                </div>
                <p className="text-sm text-admin-text-primary">
                  {task.createdBy.firstName} {task.createdBy.lastName}
                </p>
              </div>

              <Separator />

              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-admin-text-secondary">
                  <Clock className="h-3 w-3" />
                  Date de creation
                </div>
                <p className="text-sm text-admin-text-primary">
                  {formatDate(task.createdAt)}
                </p>
              </div>

              {task.completedAt && (
                <>
                  <Separator />
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-admin-text-secondary">
                      <CheckCircle2 className="h-3 w-3" />
                      Terminee le
                    </div>
                    <p className="text-sm text-admin-text-primary">
                      {formatDate(task.completedAt)}
                    </p>
                  </div>
                </>
              )}

              <Separator />

              <div className="space-y-1">
                <p className="text-xs text-admin-text-secondary">ID</p>
                <p className="text-xs font-mono text-admin-text-secondary">
                  {task.id}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete confirmation */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Supprimer la tache"
        description={`Etes-vous sur de vouloir supprimer la tache "${task.title}" ? Cette action est irreversible.`}
        onConfirm={handleDelete}
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  )
}
