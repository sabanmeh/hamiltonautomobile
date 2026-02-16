"use client"

import { useCallback, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import {
  Search,
  ListTodo,
  Calendar,
  User,
  ArrowUpDown,
} from "lucide-react"

import { cn, formatDate } from "@/lib/utils"
import { toggleTaskStatus } from "@/lib/actions/calendar"

import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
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

interface TaskListClientProps {
  tasks: Array<{
    id: string
    title: string
    description: string | null
    priority: string
    status: string
    dueDate: string | null
    completedAt: string | null
    assignee: { id: string; firstName: string; lastName: string }
    createdBy: { id: string; firstName: string; lastName: string }
    createdAt: string
  }>
  advisors: Array<{ id: string; firstName: string; lastName: string }>
  currentFilters: Record<string, string | undefined>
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
// Helpers
// ---------------------------------------------------------------------------

function isOverdue(dueDate: string | null, status: string): boolean {
  if (!dueDate || status === "DONE") return false
  return new Date(dueDate) < new Date()
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TaskListClient({
  tasks,
  advisors,
  currentFilters,
}: TaskListClientProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // ---------------------------------------------------------------------------
  // Filter handling
  // ---------------------------------------------------------------------------

  const updateFilter = useCallback(
    (key: string, value: string | undefined) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== "all") {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`)
      })
    },
    [router, pathname, searchParams]
  )

  const handleSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value.trim()) {
        params.set("search", value)
      } else {
        params.delete("search")
      }
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`)
      })
    },
    [router, pathname, searchParams]
  )

  const handleOverdueToggle = useCallback(
    (checked: boolean | "indeterminate") => {
      const params = new URLSearchParams(searchParams.toString())
      if (checked === true) {
        params.set("overdue", "true")
      } else {
        params.delete("overdue")
      }
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`)
      })
    },
    [router, pathname, searchParams]
  )

  // ---------------------------------------------------------------------------
  // Toggle task status
  // ---------------------------------------------------------------------------

  const handleToggle = async (taskId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const result = await toggleTaskStatus(taskId)
    if (result.success) {
      toast.success("Statut de la tache mis a jour")
      router.refresh()
    } else {
      toast.error(result.error)
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className={cn("space-y-4", isPending && "opacity-60 pointer-events-none")}>
      {/* Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-admin-text-secondary" />
          <Input
            placeholder="Rechercher une tache..."
            defaultValue={currentFilters.search ?? ""}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Assignee filter */}
        <Select
          value={currentFilters.assigneeId ?? "all"}
          onValueChange={(value) => updateFilter("assigneeId", value)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Conseiller" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les conseillers</SelectItem>
            {advisors.map((advisor) => (
              <SelectItem key={advisor.id} value={advisor.id}>
                {advisor.firstName} {advisor.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status filter */}
        <Select
          value={currentFilters.status ?? "all"}
          onValueChange={(value) => updateFilter("status", value)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="TODO">A faire</SelectItem>
            <SelectItem value="IN_PROGRESS">En cours</SelectItem>
            <SelectItem value="DONE">Terminee</SelectItem>
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={currentFilters.priority ?? "all"}
          onValueChange={(value) => updateFilter("priority", value)}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Priorite" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les priorites</SelectItem>
            <SelectItem value="LOW">Basse</SelectItem>
            <SelectItem value="MEDIUM">Moyenne</SelectItem>
            <SelectItem value="HIGH">Haute</SelectItem>
            <SelectItem value="URGENT">Urgente</SelectItem>
          </SelectContent>
        </Select>

        {/* Overdue toggle */}
        <label className="flex items-center gap-2 cursor-pointer">
          <Checkbox
            checked={currentFilters.overdue === "true"}
            onCheckedChange={handleOverdueToggle}
          />
          <span className="text-sm text-admin-text-secondary">En retard</span>
        </label>
      </div>

      {/* Sort controls */}
      <div className="flex items-center gap-2 text-sm text-admin-text-secondary">
        <ArrowUpDown className="h-3.5 w-3.5" />
        <span>Trier par :</span>
        <button
          type="button"
          className={cn(
            "hover:text-admin-primary transition-colors",
            (!searchParams.get("sortBy") || searchParams.get("sortBy") === "dueDate") &&
              "text-admin-primary font-medium"
          )}
          onClick={() => updateFilter("sortBy", "dueDate")}
        >
          Echeance
        </button>
        <span>&middot;</span>
        <button
          type="button"
          className={cn(
            "hover:text-admin-primary transition-colors",
            searchParams.get("sortBy") === "priority" &&
              "text-admin-primary font-medium"
          )}
          onClick={() => updateFilter("sortBy", "priority")}
        >
          Priorite
        </button>
        <span>&middot;</span>
        <button
          type="button"
          className={cn(
            "hover:text-admin-primary transition-colors",
            searchParams.get("sortBy") === "createdAt" &&
              "text-admin-primary font-medium"
          )}
          onClick={() => updateFilter("sortBy", "createdAt")}
        >
          Date de creation
        </button>
      </div>

      {/* Task list */}
      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 mb-4">
            <ListTodo className="h-6 w-6 text-admin-text-secondary" />
          </div>
          <h3 className="text-lg font-medium text-admin-text-primary mb-1">
            Aucune tache
          </h3>
          <p className="text-sm text-admin-text-secondary text-center max-w-sm">
            Aucune tache ne correspond a vos criteres de recherche. Modifiez vos filtres ou creez une nouvelle tache.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => {
            const overdue = isOverdue(task.dueDate, task.status)
            const isDone = task.status === "DONE"

            return (
              <Link
                key={task.id}
                href={`/admin/equipe/taches/${task.id}`}
                className="block"
              >
                <div
                  className={cn(
                    "group rounded-xl border border-admin-border bg-white p-4 hover:shadow-md transition-shadow",
                    isDone && "opacity-70"
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <div className="pt-0.5">
                      <Checkbox
                        checked={isDone}
                        onClick={(e) => handleToggle(task.id, e)}
                        className="cursor-pointer"
                      />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3
                          className={cn(
                            "text-sm font-semibold text-admin-text-primary",
                            isDone && "line-through text-admin-text-secondary"
                          )}
                        >
                          {task.title}
                        </h3>

                        {/* Priority badge */}
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            PRIORITY_COLORS[task.priority]
                          )}
                        >
                          {PRIORITY_LABELS[task.priority] ?? task.priority}
                        </Badge>

                        {/* Status badge */}
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            STATUS_COLORS[task.status]
                          )}
                        >
                          {STATUS_LABELS[task.status] ?? task.status}
                        </Badge>
                      </div>

                      {/* Meta row */}
                      <div className="flex items-center gap-4 mt-2 text-xs text-admin-text-secondary flex-wrap">
                        {/* Due date */}
                        {task.dueDate && (
                          <span
                            className={cn(
                              "flex items-center gap-1",
                              overdue && "text-red-600 font-medium"
                            )}
                          >
                            <Calendar className="h-3 w-3" />
                            {formatDate(task.dueDate)}
                            {overdue && " (en retard)"}
                          </span>
                        )}

                        {/* Assignee */}
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {task.assignee.firstName} {task.assignee.lastName}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
