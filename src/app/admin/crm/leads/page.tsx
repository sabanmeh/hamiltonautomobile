import { getLeads, getAdvisors } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { LeadListClient } from "@/components/admin/crm/LeadListClient"
import type { LeadSource, LeadScore, LeadStatus } from "@/generated/prisma/enums"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function LeadsPage({ searchParams }: PageProps) {
  const params = await searchParams

  const page = params.page ? Number(params.page) : 1
  const perPage = params.perPage ? Number(params.perPage) : 20
  const search = typeof params.search === "string" ? params.search : undefined
  const status = typeof params.status === "string" ? (params.status as LeadStatus) : undefined
  const score = typeof params.score === "string" ? (params.score as LeadScore) : undefined
  const source = typeof params.source === "string" ? (params.source as LeadSource) : undefined
  const assignedToId =
    typeof params.assignedToId === "string" ? params.assignedToId : undefined
  const sortBy = typeof params.sortBy === "string" ? (params.sortBy as "createdAt" | "status" | "score") : undefined
  const sortOrder =
    typeof params.sortOrder === "string"
      ? (params.sortOrder as "asc" | "desc")
      : undefined

  const [leadsResult, advisors] = await Promise.all([
    getLeads({
      page,
      perPage,
      search,
      status,
      score,
      source,
      assignedToId,
      sortBy,
      sortOrder,
    }),
    getAdvisors(),
  ])

  return (
    <div>
      <PageHeader title="Leads">
        <Button asChild>
          <Link href="/admin/crm/leads/nouveau">
            <Plus className="h-4 w-4" />
            Ajouter un lead
          </Link>
        </Button>
      </PageHeader>

      <LeadListClient
        leads={leadsResult.leads}
        total={leadsResult.total}
        page={leadsResult.page}
        perPage={leadsResult.perPage}
        totalPages={leadsResult.totalPages}
        advisors={advisors}
      />
    </div>
  )
}
