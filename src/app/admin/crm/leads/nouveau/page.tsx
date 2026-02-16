import { getAdvisors } from "@/lib/queries/crm"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { LeadForm } from "@/components/admin/crm/LeadForm"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function NouveauLeadPage() {
  const advisors = await getAdvisors()

  return (
    <div>
      <PageHeader title="Nouveau lead">
        <Button variant="outline" asChild>
          <Link href="/admin/crm/leads">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>
      <LeadForm mode="create" advisors={advisors} />
    </div>
  )
}
