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
import { Users, UserCheck, Percent } from "lucide-react";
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
import { formatNumber } from "@/lib/utils";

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

interface LeadData {
  totalLeads: number;
  convertedLeads: number;
  conversionRate: number;
  bySource: { source: string; count: number }[];
  byScore: { score: string; count: number }[];
  byAdvisor: { name: string; count: number; converted: number }[];
}

interface LeadReportTabProps {
  leadData: LeadData;
}

const SOURCE_LABELS: Record<string, string> = {
  WEBSITE: "Site web",
  PHONE: "Telephone",
  WALK_IN: "Visite",
  REFERRAL: "Recommandation",
  SOCIAL_MEDIA: "Reseaux sociaux",
  EMAIL: "Email",
  OTHER: "Autre",
};

export function LeadReportTab({ leadData }: LeadReportTabProps) {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total leads"
          value={formatNumber(leadData.totalLeads)}
          icon={Users}
        />
        <StatCard
          title="Convertis"
          value={formatNumber(leadData.convertedLeads)}
          icon={UserCheck}
        />
        <StatCard
          title="Taux de conversion"
          value={`${leadData.conversionRate.toFixed(1)}%`}
          icon={Percent}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* By Source Pie Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Leads par source
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={leadData.bySource}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, value }) =>
                    `${SOURCE_LABELS[name ?? ""] ?? name} (${value})`
                  }
                >
                  {leadData.bySource.map((_, index) => (
                    <Cell
                      key={`cell-source-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    formatNumber(Number(value ?? 0)),
                    SOURCE_LABELS[String(name)] ?? name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* By Score Bar Chart */}
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-admin-text-primary">
              Leads par score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={leadData.byScore}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="score"
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis tick={{ fontSize: 12 }} tickLine={false} />
                <Tooltip
                  formatter={(value) => [
                    formatNumber(Number(value ?? 0)),
                    "Leads",
                  ]}
                />
                <Legend formatter={() => "Leads"} />
                <Bar
                  dataKey="count"
                  fill={CHART_COLORS[2]}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* By Advisor Table */}
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-admin-text-primary">
            Leads par conseiller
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
                  Total leads
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Convertis
                </TableHead>
                <TableHead className="text-admin-text-secondary text-right">
                  Taux de conversion
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leadData.byAdvisor.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-admin-text-secondary py-8"
                  >
                    Aucune donnee disponible
                  </TableCell>
                </TableRow>
              ) : (
                leadData.byAdvisor.map((advisor, index) => {
                  const rate =
                    advisor.count > 0
                      ? ((advisor.converted / advisor.count) * 100).toFixed(1)
                      : "0.0";
                  return (
                    <TableRow key={`${advisor.name}-${index}`}>
                      <TableCell className="font-medium text-admin-text-primary">
                        {advisor.name}
                      </TableCell>
                      <TableCell className="text-right text-admin-text-primary">
                        {formatNumber(advisor.count)}
                      </TableCell>
                      <TableCell className="text-right text-admin-text-primary">
                        {formatNumber(advisor.converted)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-admin-text-primary">
                        {rate}%
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
