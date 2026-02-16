import { getPipelineStages, getAdvisors } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { DealForm } from "@/components/admin/crm/DealForm"

export default async function NouvelleAffairePage() {
  const [stages, advisors] = await Promise.all([
    getPipelineStages(),
    getAdvisors(),
  ])

  return (
    <div>
      <PageHeader title="Nouvelle affaire">
        <Button variant="outline" asChild>
          <Link href="/admin/crm/pipeline">
            <ArrowLeft className="h-4 w-4" />
            Retour au pipeline
          </Link>
        </Button>
      </PageHeader>

      <DealForm
        mode="create"
        stages={JSON.parse(JSON.stringify(stages))}
        advisors={JSON.parse(JSON.stringify(advisors))}
      />
    </div>
  )
}
