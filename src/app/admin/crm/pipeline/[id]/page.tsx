import { notFound } from "next/navigation"
import { getDealById, getPipelineStages } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { DealDetail } from "@/components/admin/crm/DealDetail"
import { Badge } from "@/components/ui/badge"

interface DealDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function DealDetailPage({ params }: DealDetailPageProps) {
  const { id } = await params

  const [deal, stages] = await Promise.all([
    getDealById(id),
    getPipelineStages(),
  ])

  if (!deal) {
    notFound()
  }

  return (
    <div>
      <PageHeader title={deal.title}>
        <Badge
          className="text-white text-xs"
          style={{ backgroundColor: deal.stage.color }}
        >
          {deal.stage.name}
        </Badge>
      </PageHeader>

      <DealDetail deal={deal} stages={stages} />
    </div>
  )
}
