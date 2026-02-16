import { notFound } from "next/navigation"

import { getTaskById, getAdvisorsForCalendar } from "@/lib/queries/calendar"

import { TaskDetail } from "@/components/admin/tasks/TaskDetail"

interface TaskDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const { id } = await params

  const [task, advisors] = await Promise.all([
    getTaskById(id),
    getAdvisorsForCalendar(),
  ])

  if (!task) {
    notFound()
  }

  const serializedTask = JSON.parse(JSON.stringify(task))

  return (
    <div>
      <TaskDetail task={serializedTask} advisors={advisors} />
    </div>
  )
}
