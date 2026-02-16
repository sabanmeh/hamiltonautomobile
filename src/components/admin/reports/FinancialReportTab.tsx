"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, DollarSign } from "lucide-react";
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
import { cn, formatPrice } from "@/lib/utils";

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

interface FinancialData {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  monthlyData: {
    month: string;
    revenue: number;
    expenses: number;
    profit: number;
  }[];
  vehicleMargins: {
    vehicleId: string;
    brand: string;
    model: string;
    year: number;
    purchasePrice: number;
    totalExpenses: number;
    sellingPrice: number;
    margin: number;
    marginPercent: number;
  }[];
}

interface FinancialReportTabProps {
  financialData: FinancialData;
}

export function FinancialReportTab({
  financialData,
}: FinancialReportTabProps) {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Revenus"
          value={formatPrice(financialData.totalRevenue)}
          icon={TrendingUp}
        />
        <StatCard
          title="Depenses"
          value={formatPrice(financialData.totalExpenses)}
          icon={TrendingDown}
        />
        <StatCard
          title="Benefice net"
          value={formatPrice(financialData.netProfit)}
          icon={DollarSign}
        />
      </div>

      {/* Monthly Line Chart */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Evolution mensuelle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={financialData.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                tickFormatter={(value) =>
                  `${(Number(value) / 1000).toFixed(0)}k`
                }
              />
              <Tooltip
                formatter={(value, name) => {
                  const labels: Record<string, string> = {
                    revenue: "Revenus",
                    expenses: "Depenses",
                    profit: "Benefice",
                  };
                  return [
                    formatPrice(Number(value ?? 0)),
                    labels[String(name)] ?? name,
                  ];
                }}
              />
              <Legend
                formatter={(value) => {
                  const labels: Record<string, string> = {
                    revenue: "Revenus",
                    expenses: "Depenses",
                    profit: "Benefice",
                  };
                  return labels[value] ?? value;
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke={CHART_COLORS[3]}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke={CHART_COLORS[1]}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Vehicle Margins Table */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Marges par vehicule
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-admin-text-secondary">
                  Marque
                </TableHead>
                <TableHead className="text-admin-text-secondary">
                  Modele
                </TableHead>
                <TableHead className="text-admin-text-secondary text-center">
                  Annee
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Prix d&apos;achat
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Depenses
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Prix de vente
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Marge
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Marge %
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {financialData.vehicleMargins.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center text-admin-text-secondary py-8"
                  >
                    Aucune donnee disponible
                  </TableCell>
                </TableRow>
              ) : (
                financialData.vehicleMargins.map((vehicle) => (
                  <TableRow key={vehicle.vehicleId}>
                    <TableCell className="font-medium text-admin-text-primary">
                      {vehicle.brand}
                    </TableCell>
                    <TableCell className="text-admin-text-primary">
                      {vehicle.model}
                    </TableCell>
                    <TableCell className="text-center text-admin-text-primary">
                      {vehicle.year}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {formatPrice(vehicle.purchasePrice)}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {formatPrice(vehicle.totalExpenses)}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {formatPrice(vehicle.sellingPrice)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-semibold",
                        vehicle.margin >= 0 ? "text-green-600" : "text-red-600"
                      )}
                    >
                      {formatPrice(vehicle.margin)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right font-mono font-semibold",
                        vehicle.marginPercent >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      )}
                    >
                      {vehicle.marginPercent.toFixed(1)}%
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
