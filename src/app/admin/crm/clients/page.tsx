import { Plus } from "lucide-react"
import Link from "next/link"

import { getClients } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { ClientListClient } from "@/components/admin/crm/ClientListClient"
import { SWISS_CANTONS } from "@/lib/constants"
import type { ClientType } from "@/generated/prisma/enums"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ClientsPage({ searchParams }: PageProps) {
  const params = await searchParams

  const page = params.page ? Number(params.page) : 1
  const perPage = params.perPage ? Number(params.perPage) : 20
  const search = typeof params.search === "string" ? params.search : undefined
  const type = typeof params.type === "string" ? (params.type as ClientType) : undefined
  const canton = typeof params.canton === "string" ? params.canton : undefined
  const sortBy = typeof params.sortBy === "string" ? (params.sortBy as "lastName" | "createdAt" | "email") : undefined
  const sortOrder =
    typeof params.sortOrder === "string"
      ? (params.sortOrder as "asc" | "desc")
      : undefined

  const result = await getClients({
    page,
    perPage,
    search,
    type,
    canton,
    sortBy,
    sortOrder,
  })

  return (
    <div>
      <PageHeader title="Clients">
        <Button asChild>
          <Link href="/admin/crm/clients/nouveau">
            <Plus className="h-4 w-4" />
            Ajouter un client
          </Link>
        </Button>
      </PageHeader>

      <ClientListClient
        clients={result.clients}
        total={result.total}
        page={result.page}
        perPage={result.perPage}
        totalPages={result.totalPages}
        cantons={[...SWISS_CANTONS]}
      />
    </div>
  )
}
