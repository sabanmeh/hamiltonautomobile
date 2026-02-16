import { getVehicleCategories } from "@/lib/queries/vehicles"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { VehicleForm } from "@/components/admin/vehicles/VehicleForm"

export default async function NouveauVehiculePage() {
  const categories = await getVehicleCategories()

  return (
    <div>
      <PageHeader title="Nouveau vehicule" />
      <VehicleForm mode="create" categories={categories} />
    </div>
  )
}
