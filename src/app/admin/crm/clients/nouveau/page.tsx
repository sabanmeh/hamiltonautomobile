import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { PageHeader } from "@/components/admin/shared/PageHeader"
import { Button } from "@/components/ui/button"
import { ClientForm } from "@/components/admin/crm/ClientForm"

export default function NouveauClientPage() {
  return (
    <div>
      <PageHeader title="Nouveau client">
        <Button variant="outline" asChild>
          <Link href="/admin/crm/clients">
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>
        </Button>
      </PageHeader>

      <ClientForm mode="create" />
    </div>
  )
}
