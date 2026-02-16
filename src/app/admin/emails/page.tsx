import { Mail, Send, CheckCircle2, AlertTriangle } from "lucide-react"

import { getEmails, getEmailStats } from "@/lib/queries/emails"
import { formatNumber } from "@/lib/utils"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatCard } from "@/components/admin/shared/StatCard"
import { EmailListClient } from "@/components/admin/emails/EmailListClient"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function EmailsPage({ searchParams }: PageProps) {
  const params = await searchParams

  const page = params.page ? Number(params.page) : 1
  const perPage = params.perPage ? Number(params.perPage) : 20
  const search = typeof params.search === "string" ? params.search : undefined

  const [stats, result] = await Promise.all([
    getEmailStats(),
    getEmails({ page, perPage, search }),
  ])

  return (
    <div>
      <PageHeader title="Emails" description="Historique et envoi d'emails" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total" value={formatNumber(stats.total)} icon={Mail} />
        <StatCard title="Envoyes" value={formatNumber(stats.sent)} icon={Send} />
        <StatCard title="Livres" value={formatNumber(stats.delivered)} icon={CheckCircle2} />
        <StatCard title="Rebonds" value={formatNumber(stats.bounced)} icon={AlertTriangle} />
      </div>

      <EmailListClient
        emails={JSON.parse(JSON.stringify(result.emails))}
        total={result.total}
        page={result.page}
        perPage={result.perPage}
        totalPages={result.totalPages}
      />
    </div>
  )
}
