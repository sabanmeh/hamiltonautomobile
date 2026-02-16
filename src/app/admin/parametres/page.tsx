import { PageHeader } from "@/components/admin/shared/PageHeader"
import {
  getGarageInfo,
  getTags,
  getPipelineStages,
  getAppointmentTypes,
  getDocumentCategoriesForSettings,
  getVehicleCategoriesForSettings,
} from "@/lib/queries/settings"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GarageInfoForm } from "@/components/admin/settings/GarageInfoForm"
import { PipelineStagesEditor } from "@/components/admin/settings/PipelineStagesEditor"
import { AppointmentTypesEditor } from "@/components/admin/settings/AppointmentTypesEditor"
import { DocumentCategoriesEditor } from "@/components/admin/settings/DocumentCategoriesEditor"
import { VehicleCategoriesEditor } from "@/components/admin/settings/VehicleCategoriesEditor"
import { TagsEditor } from "@/components/admin/settings/TagsEditor"

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ParametresPage({ searchParams }: PageProps) {
  const params = await searchParams
  const tab = typeof params.tab === "string" ? params.tab : "garage"

  const [garageInfo, tags, stages, appointmentTypes, docCategories, vehicleCategories] =
    await Promise.all([
      getGarageInfo(),
      getTags(),
      getPipelineStages(),
      getAppointmentTypes(),
      getDocumentCategoriesForSettings(),
      getVehicleCategoriesForSettings(),
    ])

  return (
    <div>
      <PageHeader title="Parametres" description="Configuration du systeme" />

      <Tabs defaultValue={tab} className="space-y-6">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="garage">Garage</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="rdv">Rendez-vous</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="vehicules">Vehicules</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
        </TabsList>

        <TabsContent value="garage">
          <GarageInfoForm settings={garageInfo} />
        </TabsContent>

        <TabsContent value="pipeline">
          <PipelineStagesEditor stages={JSON.parse(JSON.stringify(stages))} />
        </TabsContent>

        <TabsContent value="rdv">
          <AppointmentTypesEditor types={JSON.parse(JSON.stringify(appointmentTypes))} />
        </TabsContent>

        <TabsContent value="documents">
          <DocumentCategoriesEditor categories={JSON.parse(JSON.stringify(docCategories))} />
        </TabsContent>

        <TabsContent value="vehicules">
          <VehicleCategoriesEditor categories={JSON.parse(JSON.stringify(vehicleCategories))} />
        </TabsContent>

        <TabsContent value="tags">
          <TagsEditor tags={JSON.parse(JSON.stringify(tags))} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
