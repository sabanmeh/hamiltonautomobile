"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Sample data until real historical data is available
const sampleData = [
  { month: "Sept", ventes: 4 },
  { month: "Oct", ventes: 7 },
  { month: "Nov", ventes: 5 },
  { month: "Dec", ventes: 9 },
  { month: "Jan", ventes: 6 },
  { month: "Fev", ventes: 8 },
];

export function SalesChart() {
  return (
    <Card className="border-admin-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-admin-text-primary">
          Ventes mensuelles
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sampleData}
              margin={{ top: 5, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--color-admin-border, #e5e7eb)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "var(--color-admin-text-muted, #9ca3af)" }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "var(--color-admin-text-muted, #9ca3af)" }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid var(--color-admin-border, #e5e7eb)",
                  borderRadius: "8px",
                  fontSize: "13px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                cursor={{ fill: "var(--color-admin-bg-subtle, #f9fafb)", opacity: 0.5 }}
                labelFormatter={(label) => label}
                formatter={(value) => [`${value ?? 0} vehicules`, "Ventes"]}
              />
              <Bar
                dataKey="ventes"
                fill="var(--color-admin-primary, #2563eb)"
                radius={[6, 6, 0, 0]}
                maxBarSize={48}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-admin-text-muted mt-3 text-center">
          Donnees fictives — les statistiques historiques seront disponibles prochainement
        </p>
      </CardContent>
    </Card>
  );
}
