import {
  getDocuments,
  getDocumentCategories,
  getDocumentStats,
} from "@/lib/queries/documents"
import { PageHeader } from "@/components/admin/shared/PageHeader"
import { StatCard } from "@/components/admin/shared/StatCard"
import { DocumentListClient } from "@/components/admin/documents/DocumentListClient"
import { FileText, HardDrive, FolderOpen } from "lucide-react"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTotalSize(bytes: number): string {
  if (bytes === 0) return "0 B"
  const k = 1024
  const sizes = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i]
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function DocumentsPage({ searchParams }: PageProps) {
  const params = await searchParams

  // Parse search params for the query
  const page = params.page ? Number(params.page) : 1
  const perPage = params.perPage ? Number(params.perPage) : 20
  const search = typeof params.search === "string" ? params.search : undefined
  const categoryId =
    typeof params.categoryId === "string" ? params.categoryId : undefined
  const clientId =
    typeof params.clientId === "string" ? params.clientId : undefined
  const vehicleId =
    typeof params.vehicleId === "string" ? params.vehicleId : undefined
  const dealId =
    typeof params.dealId === "string" ? params.dealId : undefined

  const [stats, documentsResult, categories] = await Promise.all([
    getDocumentStats(),
    getDocuments({
      page,
      perPage,
      search,
      categoryId,
      clientId,
      vehicleId,
      dealId,
    }),
    getDocumentCategories(),
  ])

  // Build current filters for the client component
  const currentFilters: Record<string, string | undefined> = {
    search,
    categoryId,
    clientId,
    vehicleId,
    dealId,
  }

  return (
    <div>
      <PageHeader title="Documents" description="Gestion des documents" />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          title="Total documents"
          value={stats.totalDocuments}
          icon={FileText}
        />
        <StatCard
          title="Taille totale"
          value={formatTotalSize(stats.totalSize)}
          icon={HardDrive}
        />
        <StatCard
          title="Categories"
          value={Object.keys(stats.categoryCounts).length}
          icon={FolderOpen}
        />
      </div>

      {/* Document list */}
      <DocumentListClient
        documents={JSON.parse(JSON.stringify(documentsResult.documents))}
        categories={JSON.parse(JSON.stringify(categories))}
        total={documentsResult.total}
        page={documentsResult.page}
        perPage={documentsResult.perPage}
        totalPages={documentsResult.totalPages}
        currentFilters={currentFilters}
      />
    </div>
  )
}
