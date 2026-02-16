import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { getRoles } from "@/lib/queries/staff"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { StaffForm } from "@/components/admin/staff/StaffForm"

export default async function NouvelEmployePage() {
  const roles = await getRoles()

  return (
    <div>
      <PageHeader title="Nouvel employe" description="Creer un nouveau compte employe">
        <Button variant="outline" asChild>
          <Link href="/admin/equipe">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <StaffForm mode="create" roles={JSON.parse(JSON.stringify(roles))} />
    </div>
  )
}
