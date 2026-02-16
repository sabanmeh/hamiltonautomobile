import { Car, Clock, TrendingUp, Banknote } from "lucide-react";
import {
  getVehicleStats,
  getRecentVehicleActivity,
} from "@/lib/queries/vehicles";
import { formatPrice } from "@/lib/utils";
import { PageHeader } from "@/components/admin/shared/PageHeader";
import { StatCard } from "@/components/admin/shared/StatCard";
import { SalesChart } from "@/components/admin/dashboard/SalesChart";
import { StatusDistribution } from "@/components/admin/dashboard/StatusDistribution";
import { ActivityFeed } from "@/components/admin/dashboard/ActivityFeed";

export default async function DashboardPage() {
  const [stats, recentActivity] = await Promise.all([
    getVehicleStats(),
    getRecentVehicleActivity(15),
  ]);

  // Build status distribution data from the stats we have
  const statusDistributionData = [
    { name: "En stock", value: stats.totalInStock, color: "#22c55e" },
    { name: "Reserve", value: stats.totalReserved, color: "#f59e0b" },
    { name: "Vendu (ce mois)", value: stats.soldThisMonth, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  return (
    <div>
      {/* Header */}
      <PageHeader title="Tableau de bord" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Vehicules en stock"
          value={stats.totalInStock}
          icon={Car}
        />
        <StatCard
          title="Reserves"
          value={stats.totalReserved}
          icon={Clock}
        />
        <StatCard
          title="Vendus ce mois"
          value={stats.soldThisMonth}
          icon={TrendingUp}
        />
        <StatCard
          title="Valeur du stock"
          value={formatPrice(stats.totalValue)}
          icon={Banknote}
        />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left: Monthly sales chart (2/3 width) */}
        <div className="lg:col-span-2">
          <SalesChart />
        </div>

        {/* Right: Status distribution pie chart (1/3 width) */}
        <div className="lg:col-span-1">
          <StatusDistribution data={statusDistributionData} />
        </div>
      </div>

      {/* Activity feed */}
      <ActivityFeed activities={recentActivity} />
    </div>
  );
}
