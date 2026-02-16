"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StatusDistributionItem {
  name: string;
  value: number;
  color: string;
}

interface StatusDistributionProps {
  data: StatusDistributionItem[];
}

export function StatusDistribution({ data }: StatusDistributionProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  // If there's no data, show a placeholder
  if (total === 0) {
    return (
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-admin-text-primary">
            Repartition par statut
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[300px]">
            <p className="text-sm text-admin-text-muted">
              Aucun vehicule en stock
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-admin-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-admin-text-primary">
          Repartition par statut
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="45%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid var(--color-admin-border, #e5e7eb)",
                  borderRadius: "8px",
                  fontSize: "13px",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                }}
                formatter={(value, name) => {
                  const v = Number(value ?? 0);
                  return [`${v} vehicule${v > 1 ? "s" : ""}`, name];
                }}
              />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                formatter={(value: string) => (
                  <span className="text-xs text-admin-text-secondary">
                    {value}
                  </span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
