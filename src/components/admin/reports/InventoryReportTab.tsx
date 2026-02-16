"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Package, Warehouse, Clock } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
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

interface InventoryData {
  totalVehicles: number;
  totalStockValue: number;
  byStatus: { status: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byFuelType: { fuelType: string; count: number }[];
  averageDaysInStock: number;
  slowMovers: {
    id?: string;
    brand?: string;
    model?: string;
    year?: number;
    daysInStock?: number;
    price?: number;
    status?: string;
  }[];
}

interface InventoryReportTabProps {
  inventoryData: InventoryData;
}

const STATUS_LABELS: Record<string, string> = {
  AVAILABLE: "Disponible",
  RESERVED: "Reserve",
  SOLD: "Vendu",
  IN_TRANSIT: "En transit",
  IN_PREPARATION: "En preparation",
};

export function InventoryReportTab({ inventoryData }: InventoryReportTabProps) {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total vehicules"
          value={formatNumber(inventoryData.totalVehicles)}
          icon={Package}
        />
        <StatCard
          title="Valeur du stock"
          value={formatPrice(inventoryData.totalStockValue)}
          icon={Warehouse}
        />
        <StatCard
          title="Jours moyens en stock"
          value={`${formatNumber(inventoryData.averageDaysInStock)} jours`}
          icon={Clock}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* By Status Pie Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Par statut
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={inventoryData.byStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ name, value }) =>
                    `${STATUS_LABELS[name ?? ""] ?? name} (${value})`
                  }
                >
                  {inventoryData.byStatus.map((_, index) => (
                    <Cell
                      key={`cell-status-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    formatNumber(Number(value ?? 0)),
                    STATUS_LABELS[String(name)] ?? name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* By Category Bar Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Par categorie
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventoryData.byCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} />
                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value ?? 0)),
                    "Vehicules",
                  ]}
                />
                <Bar
                  dataKey="count"
                  fill={CHART_COLORS[0]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* By Fuel Type Bar Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Par carburant
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={inventoryData.byFuelType}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="fuelType"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} />
                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value ?? 0)),
                    "Vehicules",
                  ]}
                />
                <Legend formatter={() => "Vehicules"} />
                <Bar
                  dataKey="count"
                  fill={CHART_COLORS[4]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Slow Movers Table */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Vehicules lents (plus de 90 jours en stock)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-admin-text-secondary">
                  Vehicule
                </TableHead>
                <TableHead className="text-admin-text-secondary">
                  Annee
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Prix
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Jours en stock
                </TableHead>
                <TableHead className="text-admin-text-secondary">
                  Statut
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventoryData.slowMovers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center text-admin-text-secondary py-8"
                  >
                    Aucun vehicule lent en stock
                  </TableCell>
                </TableRow>
              ) : (
                inventoryData.slowMovers.map((vehicle, index) => (
                  <TableRow key={vehicle.id ?? index}>
                    <TableCell className="font-medium text-admin-text-primary">
                      {vehicle.brand} {vehicle.model}
                    </TableCell>
                    <TableCell className="text-admin-text-primary">
                      {vehicle.year}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary">
                      {vehicle.price ? formatPrice(vehicle.price) : "-"}
                    </TableCell>
                    <TableCell className="text-right text-admin-text-primary font-mono">
                      {vehicle.daysInStock ?? "-"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {STATUS_LABELS[vehicle.status ?? ""] ??
                          vehicle.status ??
                          "-"}
                      </Badge>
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
