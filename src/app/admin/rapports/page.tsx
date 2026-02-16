import { Suspense } from "react";
import { PageHeader } from "@/components/admin/shared/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { SalesReportTab } from "@/components/admin/reports/SalesReportTab";
import { InventoryReportTab } from "@/components/admin/reports/InventoryReportTab";
import { LeadReportTab } from "@/components/admin/reports/LeadReportTab";
import { FinancialReportTab } from "@/components/admin/reports/FinancialReportTab";
import { getSalesReport, getInventoryReport, getLeadReport, getFinancialOverview } from "@/lib/queries/reports";
import { getAdvisorsForCalendar } from "@/lib/queries/calendar";

export const metadata = {
  title: "Rapports | Hamilton Automobile",
};

export default async function RapportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const startDate = typeof params.startDate === "string" ? new Date(params.startDate) : undefined;
  const endDate = typeof params.endDate === "string" ? new Date(params.endDate) : undefined;
  const advisorId = typeof params.advisorId === "string" ? params.advisorId : undefined;

  const [salesData, inventoryData, leadData, financialData, advisors] =
    await Promise.all([
      getSalesReport({ startDate, endDate, advisorId }),
      getInventoryReport(),
      getLeadReport({ startDate, endDate }),
      getFinancialOverview({ startDate, endDate }),
      getAdvisorsForCalendar(),
    ]);

  const serializedSalesData = JSON.parse(JSON.stringify(salesData));
  const serializedInventoryData = JSON.parse(JSON.stringify(inventoryData));
  const serializedLeadData = JSON.parse(JSON.stringify(leadData));
  const serializedFinancialData = JSON.parse(JSON.stringify(financialData));
  const serializedAdvisors = JSON.parse(JSON.stringify(advisors));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rapports"
        description="Analyses et statistiques"
      />

      <Tabs defaultValue="ventes" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="ventes">Ventes</TabsTrigger>
          <TabsTrigger value="inventaire">Inventaire</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="financier">Financier</TabsTrigger>
        </TabsList>

        <TabsContent value="ventes">
          <Suspense fallback={<ReportSkeleton />}>
            <SalesReportTab
              salesData={serializedSalesData}
              advisors={serializedAdvisors}
            />
          </Suspense>
        </TabsContent>

        <TabsContent value="inventaire">
          <Suspense fallback={<ReportSkeleton />}>
            <InventoryReportTab inventoryData={serializedInventoryData} />
          </Suspense>
        </TabsContent>

        <TabsContent value="leads">
          <Suspense fallback={<ReportSkeleton />}>
            <LeadReportTab leadData={serializedLeadData} />
          </Suspense>
        </TabsContent>

        <TabsContent value="financier">
          <Suspense fallback={<ReportSkeleton />}>
            <FinancialReportTab financialData={serializedFinancialData} />
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}
