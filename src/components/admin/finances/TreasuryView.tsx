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
import { Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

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

interface MonthlyCashflow {
  month: string;
  inflow: number;
  outflow: number;
  net: number;
}

interface TreasuryViewProps {
  totalStockValue: number;
  totalSellingValue: number;
  monthlyCashflow: MonthlyCashflow[];
}

export function TreasuryView({
  totalStockValue,
  totalSellingValue,
  monthlyCashflow,
}: TreasuryViewProps) {
  const totalInflow = monthlyCashflow.reduce((sum, m) => sum + m.inflow, 0);
  const totalOutflow = monthlyCashflow.reduce((sum, m) => sum + m.outflow, 0);
  const totalNet = monthlyCashflow.reduce((sum, m) => sum + m.net, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-admin-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-admin-text-secondary">
                  Total entrees
                </p>
                <p className="text-2xl font-semibold font-mono text-green-600">
                  {formatPrice(totalInflow)}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
                <ArrowUpRight className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-admin-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-admin-text-secondary">
                  Total sorties
                </p>
                <p className="text-2xl font-semibold font-mono text-red-600">
                  {formatPrice(totalOutflow)}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                <ArrowDownRight className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-admin-border">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-sm text-admin-text-secondary">
                  Solde net
                </p>
                <p
                  className={`text-2xl font-semibold font-mono ${
                    totalNet >= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {formatPrice(totalNet)}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-admin-primary/10">
                <Wallet className="h-5 w-5 text-admin-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Cashflow Chart */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Flux de tresorerie mensuel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyCashflow}>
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
                    inflow: "Entrees",
                    outflow: "Sorties",
                    net: "Net",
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
                    inflow: "Entrees",
                    outflow: "Sorties",
                    net: "Net",
                  };
                  return labels[value] ?? value;
                }}
              />
              <Line
                type="monotone"
                dataKey="inflow"
                stroke={CHART_COLORS[1]}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="outflow"
                stroke={CHART_COLORS[3]}
                strokeWidth={2}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="net"
                stroke={CHART_COLORS[0]}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
