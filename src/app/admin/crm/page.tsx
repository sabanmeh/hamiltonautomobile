import {
  Users,
  UserPlus,
  Flame,
  Briefcase,
  TrendingUp,
  Banknote,
} from "lucide-react"
import Link from "next/link"

import { getCrmStats } from "@/lib/queries/crm"
import { formatPrice, formatNumber } from "@/lib/utils"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatCard } from "@/components/admin/shared/StatCard"
import { Button } from "@/components/ui/button"

export default async function CrmPage() {
  const stats = await getCrmStats()

  return (
    <div>
      <PageHeader
        title="CRM"
        description="Gestion de la relation client"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-10">
        <StatCard
          title="Total Clients"
          value={formatNumber(stats.totalClients)}
          icon={Users}
        />
        <StatCard
          title="Total Leads"
          value={formatNumber(stats.totalLeads)}
          icon={UserPlus}
        />
        <StatCard
          title="Leads ce mois"
          value={formatNumber(stats.newLeadsThisMonth)}
          icon={TrendingUp}
        />
        <StatCard
          title="Leads chauds"
          value={formatNumber(stats.hotLeads)}
          icon={Flame}
        />
        <StatCard
          title="Affaires actives"
          value={formatNumber(stats.activeDeals)}
          icon={Briefcase}
        />
        <StatCard
          title="Valeur pipeline"
          value={formatPrice(stats.totalPipelineValue)}
          icon={Banknote}
        />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/crm/clients"
          className="group rounded-xl border border-admin-border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-admin-text-primary group-hover:text-admin-primary transition-colors">
                Clients
              </h3>
              <p className="text-sm text-admin-text-secondary">
                Gerer les fiches clients
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/crm/leads"
          className="group rounded-xl border border-admin-border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
              <UserPlus className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-admin-text-primary group-hover:text-admin-primary transition-colors">
                Leads
              </h3>
              <p className="text-sm text-admin-text-secondary">
                Suivre les prospects
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/crm/pipeline"
          className="group rounded-xl border border-admin-border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50">
              <Briefcase className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-admin-text-primary group-hover:text-admin-primary transition-colors">
                Pipeline
              </h3>
              <p className="text-sm text-admin-text-secondary">
                Suivre les affaires en cours
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  )
}
