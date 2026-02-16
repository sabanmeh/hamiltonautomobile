import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { getRoles, getPermissionModules } from "@/lib/queries/staff"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { RoleListClient } from "@/components/admin/staff/RoleListClient"

export default async function RolesPage() {
  const [roles, modules] = await Promise.all([getRoles(), getPermissionModules()])

  return (
    <div>
      <PageHeader title="Roles et Permissions" description="Gestion des roles et permissions">
        <Button variant="outline" asChild>
          <Link href="/admin/equipe">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <RoleListClient
        roles={JSON.parse(JSON.stringify(roles))}
        modules={modules}
      />
    </div>
  )
}
