import { notFound } from "next/navigation"
import { getVehicleById, getVehicleCategories } from "@/lib/queries/vehicles"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatusBadge } from "@/components/admin/shared/StatusBadge"
import { VehicleForm } from "@/components/admin/vehicles/VehicleForm"

interface EditVehiclePageProps {
  params: Promise<{ id: string }>
}

export default async function EditVehiculePage({ params }: EditVehiclePageProps) {
  const { id } = await params

  const [vehicle, categories] = await Promise.all([
    getVehicleById(id),
    getVehicleCategories(),
  ])

  if (!vehicle) {
    notFound()
  }

  return (
    <div>
      <PageHeader title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}>
        <StatusBadge status={vehicle.status} />
      </PageHeader>
      <VehicleForm
        mode="edit"
        initialData={vehicle as unknown as Record<string, unknown>}
        categories={categories}
      />
    </div>
  )
}
