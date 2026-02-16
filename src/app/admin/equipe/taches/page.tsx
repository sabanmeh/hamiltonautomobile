import { ListTodo, Clock, Loader2, CheckCircle2, AlertTriangle, Plus } from "lucide-react"
import Link from "next/link"

import { getTasks, getTaskStats, getAdvisorsForCalendar } from "@/lib/queries/calendar"
import type { TaskStatus, TaskPriority } from "@/generated/prisma/enums"
import { formatNumber } from "@/lib/utils"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatCard } from "@/components/admin/shared/StatCard"
import { Button } from "@/components/ui/button"
import { TaskListClient } from "@/components/admin/tasks/TaskListClient"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function TachesPage({ searchParams }: PageProps) {
  const params = await searchParams

  const assigneeId =
    typeof params.assigneeId === "string" ? params.assigneeId : undefined
  const status =
    typeof params.status === "string" ? params.status : undefined
  const priority =
    typeof params.priority === "string" ? params.priority : undefined
  const overdue =
    typeof params.overdue === "string" ? params.overdue === "true" : undefined
  const search =
    typeof params.search === "string" ? params.search : undefined

  const [stats, tasks, advisors] = await Promise.all([
    getTaskStats(),
    getTasks({ assigneeId, status: status as TaskStatus | undefined, priority: priority as TaskPriority | undefined, overdue, search }),
    getAdvisorsForCalendar(),
  ])

  const serializedTasks = JSON.parse(JSON.stringify(tasks))

  const currentFilters: Record<string, string | undefined> = {
    assigneeId,
    status,
    priority,
    overdue: overdue !== undefined ? String(overdue) : undefined,
    search,
  }

  return (
    <div>
      <PageHeader title="Taches" description="Gestion des taches de l'equipe">
        <Button asChild>
          <Link href="/admin/equipe/taches/nouvelle">
            <Plus className="h-4 w-4" />
            Nouvelle tache
          </Link>
        </Button>
      </PageHeader>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard
          title="Total"
          value={formatNumber(stats.total)}
          icon={ListTodo}
        />
        <StatCard
          title="A faire"
          value={formatNumber(stats.todo)}
          icon={Clock}
        />
        <StatCard
          title="En cours"
          value={formatNumber(stats.inProgress)}
          icon={Loader2}
        />
        <StatCard
          title="Terminees"
          value={formatNumber(stats.done)}
          icon={CheckCircle2}
        />
        <StatCard
          title="En retard"
          value={formatNumber(stats.overdue)}
          icon={AlertTriangle}
        />
      </div>

      {/* Task list */}
      <TaskListClient
        tasks={serializedTasks}
        advisors={advisors}
        currentFilters={currentFilters}
      />
    </div>
  )
}
