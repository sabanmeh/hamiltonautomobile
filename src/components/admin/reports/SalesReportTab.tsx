"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ShoppingCart, DollarSign, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/admin/shared/StatCard";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { formatPrice, formatNumber } from "@/lib/utils";

const CHART_COLORS = [
  "#2563EB",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#84CC16",
];

interface SalesData {
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  salesByMonth: { month: string; count: number; revenue: number }[];
  salesByBrand: { brand: string; count: number; revenue: number }[];
  salesByAdvisor: {
    advisorId: string;
    name: string;
    count: number;
    revenue: number;
  }[];
}

interface Advisor {
  id: string;
  firstName: string;
  lastName: string;
}

interface SalesReportTabProps {
  salesData: SalesData;
  advisors: Advisor[];
}

export function SalesReportTab({ salesData, advisors }: SalesReportTabProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const startDate = searchParams.get("startDate") ?? "";
  const endDate = searchParams.get("endDate") ?? "";
  const advisorId = searchParams.get("advisorId") ?? "";

  const updateFilters = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  const clearFilters = useCallback(() => {
    router.push("?");
  }, [router]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary text-base">
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-1.5">
              <Label className="text-admin-text-secondary">Date de debut</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => updateFilters("startDate", e.target.value)}
                className="w-44"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-admin-text-secondary">Date de fin</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => updateFilters("endDate", e.target.value)}
                className="w-44"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-admin-text-secondary">Conseiller</Label>
              <select
                value={advisorId}
                onChange={(e) => updateFilters("advisorId", e.target.value)}
                className="h-9 w-52 rounded-md border border-admin-border bg-white px-3 text-sm text-admin-text-primary"
              >
                <option value="">Tous les conseillers</option>
                {advisors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.firstName} {a.lastName}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Reinitialiser
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total ventes"
          value={formatNumber(salesData.totalSales)}
          icon={ShoppingCart}
        />
        <StatCard
          title="Chiffre d'affaires"
          value={formatPrice(salesData.totalRevenue)}
          icon={DollarSign}
        />
        <StatCard
          title="Prix moyen"
          value={formatPrice(salesData.averagePrice)}
          icon={TrendingUp}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sales by Month Bar Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Ventes par mois
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData.salesByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  label={{
                    value: "Nombre",
                    angle: -90,
                    position: "insideLeft",
                    style: { fontSize: 12 },
                  }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  label={{
                    value: "Revenu (CHF)",
                    angle: 90,
                    position: "insideRight",
                    style: { fontSize: 12 },
                  }}
                />
                <Tooltip
                  formatter={(value, name) => [
                    name === "revenue"
                      ? formatPrice(Number(value ?? 0))
                      : formatNumber(Number(value ?? 0)),
                    name === "revenue" ? "Revenu" : "Ventes",
                  ]}
                />
                <Legend
                  formatter={(value) =>
                    value === "revenue" ? "Revenu" : "Ventes"
                  }
                />
                <Bar
                  yAxisId="left"
                  dataKey="count"
                  fill={CHART_COLORS[0]}
                  radius={[4, 4, 0, 0]}
                  name="count"
                />
                <Bar
                  yAxisId="right"
                  dataKey="revenue"
                  fill={CHART_COLORS[1]}
                  radius={[4, 4, 0, 0]}
                  name="revenue"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Sales by Brand Pie Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Ventes par marque
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={salesData.salesByBrand}
                  dataKey="count"
                  nameKey="brand"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) => `${name} (${value})`}
                >
                  {salesData.salesByBrand.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value ?? 0)),
                    "Ventes",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Sales by Advisor Table */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Ventes par conseiller
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-admin-text-secondary">
                  Conseiller
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Nombre de ventes
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Chiffre d&apos;affaires
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesData.salesByAdvisor.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center text-admin-text-secondary py-8"
                  >
                    Aucune donnee disponible
                  </TableCell>
                </TableRow>
              ) : (
                salesData.salesByAdvisor.map((advisor) => (
                  <TableRow key={advisor.advisorId}>
                    <TableCell className="font-medium text-admin-text-primary">
                      {advisor.name}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {formatNumber(advisor.count)}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {formatPrice(advisor.revenue)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
