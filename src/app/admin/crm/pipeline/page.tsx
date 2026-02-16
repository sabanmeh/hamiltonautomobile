import { getDealsByStage, getAdvisors, getPipelineStages } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { PipelineBoard } from "@/components/admin/crm/PipelineBoard"

export default async function PipelinePage() {
  const [stages, advisors] = await Promise.all([
    getDealsByStage(),
    getAdvisors(),
  ])

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <PageHeader
        title="Pipeline"
        description="Suivez vos affaires en cours"
      >
        <Button asChild>
          <Link href="/admin/crm/pipeline/nouveau">
            <Plus className="h-4 w-4" />
            Nouvelle affaire
          </Link>
        </Button>
      </PageHeader>

      <div className="flex-1 min-h-0">
        <PipelineBoard
          initialStages={JSON.parse(JSON.stringify(stages))}
          advisors={JSON.parse(JSON.stringify(advisors))}
        />
      </div>
    </div>
  )
}
