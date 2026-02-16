import { PageHeader } from "@/components/admin/shared/PageHeader";
import { StatCard } from "@/components/admin/shared/StatCard";
import { TreasuryView } from "@/components/admin/finances/TreasuryView";
import { ConsignmentTable } from "@/components/admin/finances/ConsignmentTable";
import { getTreasuryOverview, getConsignmentReport } from "@/lib/queries/finance";
import { Warehouse, BadgeDollarSign } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export const metadata = {
  title: "Finances | Hamilton Automobile",
};

export default async function FinancesPage() {
  const [treasury, consignmentVehicles] = await Promise.all([
    getTreasuryOverview(),
    getConsignmentReport(),
  ]);

  const serializedTreasury = JSON.parse(JSON.stringify(treasury));
  const serializedConsignment = JSON.parse(JSON.stringify(consignmentVehicles));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finances"
        description="Vue d'ensemble financiere"
      />

      {/* Top-level KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          title="Valeur du stock"
          value={formatPrice(serializedTreasury.totalStockValue)}
          icon={Warehouse}
        />
        <StatCard
          title="Valeur de vente totale"
          value={formatPrice(serializedTreasury.totalSellingValue)}
          icon={BadgeDollarSign}
        />
      </div>

      {/* Treasury Cashflow View */}
      <TreasuryView
        totalStockValue={serializedTreasury.totalStockValue}
        totalSellingValue={serializedTreasury.totalSellingValue}
        monthlyCashflow={serializedTreasury.monthlyCashflow}
      />

      {/* Consignment Table */}
      <ConsignmentTable vehicles={serializedConsignment} />
    </div>
  );
}
