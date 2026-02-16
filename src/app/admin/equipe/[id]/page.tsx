import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { getUserById, getRoles } from "@/lib/queries/staff"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { StaffDetail } from "@/components/admin/staff/StaffDetail"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function StaffDetailPage({ params }: PageProps) {
  const { id } = await params
  const [user, roles] = await Promise.all([getUserById(id), getRoles()])

  if (!user) notFound()

  return (
    <div>
      <PageHeader
        title={`${user.firstName} ${user.lastName}`}
        description={user.role.name}
      >
        <Button variant="outline" asChild>
          <Link href="/admin/equipe">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <StaffDetail
        user={JSON.parse(JSON.stringify(user))}
        roles={JSON.parse(JSON.stringify(roles))}
      />
    </div>
  )
}
