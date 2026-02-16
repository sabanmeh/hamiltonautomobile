import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { getAdvisorsForCalendar } from "@/lib/queries/calendar"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { TaskForm } from "@/components/admin/tasks/TaskForm"

export default async function NouvelleTachePage() {
  const advisors = await getAdvisorsForCalendar()

  return (
    <div>
      <PageHeader title="Nouvelle tache" description="Creer une nouvelle tache pour l'equipe">
        <Button variant="outline" asChild>
          <Link href="/admin/equipe/taches">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <TaskForm mode="create" advisors={advisors} />
    </div>
  )
}
