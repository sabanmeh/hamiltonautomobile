import { Users, UserCheck, UserX, Shield } from "lucide-react"
import Link from "next/link"

import { getUsers, getRoles } from "@/lib/queries/staff"
import { formatNumber } from "@/lib/utils"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatCard } from "@/components/admin/shared/StatCard"
import { Button } from "@/components/ui/button"
import { StaffListClient } from "@/components/admin/staff/StaffListClient"

export default async function EquipePage() {
  const [users, roles] = await Promise.all([getUsers(), getRoles()])

  const activeCount = users.filter((u) => u.isActive).length
  const inactiveCount = users.filter((u) => !u.isActive).length

  return (
    <div>
      <PageHeader title="Equipe" description="Gestion des employes et des roles">
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/equipe/roles">
              <Shield className="h-4 w-4" />
              Roles
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/equipe/nouveau">
              <Users className="h-4 w-4" />
              Nouvel employe
            </Link>
          </Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total" value={formatNumber(users.length)} icon={Users} />
        <StatCard title="Actifs" value={formatNumber(activeCount)} icon={UserCheck} />
        <StatCard title="Inactifs" value={formatNumber(inactiveCount)} icon={UserX} />
        <StatCard title="Roles" value={formatNumber(roles.length)} icon={Shield} />
      </div>

      <StaffListClient
        users={JSON.parse(JSON.stringify(users))}
        roles={JSON.parse(JSON.stringify(roles))}
      />
    </div>
  )
}
