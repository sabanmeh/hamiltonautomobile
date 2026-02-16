import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { getClientById } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ClientProfile } from "@/components/admin/crm/ClientProfile"

interface ClientDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params

  const client = await getClientById(id)

  if (!client) {
    notFound()
  }

  const displayName =
    client.type === "COMPANY" && client.companyName
      ? client.companyName
      : [client.firstName, client.lastName].filter(Boolean).join(" ")

  const typeBadge =
    client.type === "COMPANY" ? (
      <Badge
        variant="secondary"
        className="bg-purple-50 text-purple-700 border-purple-200"
      >
        Entreprise
      </Badge>
    ) : (
      <Badge
        variant="secondary"
        className="bg-blue-50 text-blue-700 border-blue-200"
      >
        Particulier
      </Badge>
    )

  return (
    <div>
      <PageHeader title={displayName || "Client"}>
        {typeBadge}
        <Button variant="outline" asChild>
          <Link href="/admin/crm/clients">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <ClientProfile client={JSON.parse(JSON.stringify(client))} />
    </div>
  )
}
