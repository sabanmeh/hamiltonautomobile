import { getVehicles, getVehicleCategories } from "@/lib/queries/vehicles"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"
import { VehicleListClient } from "@/components/admin/vehicles/VehicleListClient"
import type { VehicleStatus } from "@/generated/prisma/enums"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function VehiculesPage({ searchParams }: PageProps) {
  const params = await searchParams

  // Parse search params for the query
  const page = params.page ? Number(params.page) : 1
  const perPage = params.perPage ? Number(params.perPage) : 20
  const search = typeof params.search === "string" ? params.search : undefined
  const brand = typeof params.brand === "string" ? params.brand : undefined
  const categoryId =
    typeof params.categoryId === "string" ? params.categoryId : undefined

  // Status can be a comma-separated list
  const statusParam = typeof params.status === "string" ? params.status : undefined
  const status = statusParam
    ? (statusParam.split(",") as VehicleStatus[])
    : undefined

  const [vehiclesResult, categories] = await Promise.all([
    getVehicles({
      page,
      perPage,
      search,
      brand,
      status,
      categoryId,
      sortBy: typeof params.sortBy === "string" ? params.sortBy : undefined,
      sortOrder:
        typeof params.sortOrder === "string"
          ? (params.sortOrder as "asc" | "desc")
          : undefined,
    }),
    getVehicleCategories(),
  ])

  return (
    <div>
      <PageHeader title="Vehicules">
        <Button asChild>
          <Link href="/admin/vehicules/nouveau">
            <Plus className="h-4 w-4" />
            Ajouter un vehicule
          </Link>
        </Button>
      </PageHeader>

      <VehicleListClient
        vehicles={vehiclesResult.vehicles}
        total={vehiclesResult.total}
        page={vehiclesResult.page}
        perPage={vehiclesResult.perPage}
        totalPages={vehiclesResult.totalPages}
        categories={categories}
      />
    </div>
  )
}
