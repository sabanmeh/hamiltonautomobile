import { notFound } from "next/navigation"
import { getLeadById, getAdvisors } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { LeadDetail } from "@/components/admin/crm/LeadDetail"
import { cn } from "@/lib/utils"

interface LeadDetailPageProps {
  params: Promise<{ id: string }>
}

const SCORE_LABELS: Record<string, string> = {
  HOT: "Chaud",
  WARM: "Tiede",
  COLD: "Froid",
}

const SCORE_COLORS: Record<string, string> = {
  HOT: "bg-red-50 text-red-700 border-red-200",
  WARM: "bg-amber-50 text-amber-700 border-amber-200",
  COLD: "bg-blue-50 text-blue-700 border-blue-200",
}

const STATUS_LABELS: Record<string, string> = {
  NEW: "Nouveau",
  CONTACTED: "Contacte",
  QUALIFIED: "Qualifie",
  CONVERTED: "Converti",
  LOST: "Perdu",
}

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700 border-blue-200",
  CONTACTED: "bg-cyan-50 text-cyan-700 border-cyan-200",
  QUALIFIED: "bg-green-50 text-green-700 border-green-200",
  CONVERTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  LOST: "bg-red-50 text-red-700 border-red-200",
}

export default async function LeadDetailPage({ params }: LeadDetailPageProps) {
  const { id } = await params

  const [lead, advisors] = await Promise.all([
    getLeadById(id),
    getAdvisors(),
  ])

  if (!lead) {
    notFound()
  }

  return (
    <div>
      <PageHeader title={`${lead.firstName} ${lead.lastName}`}>
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            SCORE_COLORS[lead.score]
          )}
        >
          {SCORE_LABELS[lead.score]}
        </span>
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            STATUS_COLORS[lead.status]
          )}
        >
          {STATUS_LABELS[lead.status]}
        </span>
      </PageHeader>

      <LeadDetail lead={lead} advisors={advisors} />
    </div>
  )
}
