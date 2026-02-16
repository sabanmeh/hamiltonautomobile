import { prisma } from "@/lib/prisma";
import {
  VehicleStatus,
  LeadStatus,
  TaskStatus,
} from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SalesReportParams {
  startDate?: Date;
  endDate?: Date;
  advisorId?: string;
}

export interface SalesReport {
  totalSales: number;
  totalRevenue: number;
  averagePrice: number;
  salesByMonth: { month: string; count: number; revenue: number }[];
  salesByBrand: { brand: string; count: number; revenue: number }[];
  salesByAdvisor: { advisorId: string; name: string; count: number; revenue: number }[];
}

export interface InventoryReport {
  totalVehicles: number;
  totalStockValue: number;
  byStatus: { status: string; count: number }[];
  byCategory: { category: string; count: number }[];
  byFuelType: { fuelType: string; count: number }[];
  averageDaysInStock: number;
  slowMovers: Prisma.VehicleGetPayload<{
    include: { category: true; photos: { take: 1 } };
  }>[];
}

export interface FinancialOverviewParams {
  startDate?: Date;
  endDate?: Date;
}

export interface FinancialOverview {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  monthlyData: { month: string; revenue: number; expenses: number; profit: number }[];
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

export interface LeadReportParams {
  startDate?: Date;
  endDate?: Date;
}

export interface LeadReport {
  totalLeads: number;
  convertedLeads: number;
  conversionRate: number;
  bySource: { source: string; count: number }[];
  byScore: { score: string; count: number }[];
  byAdvisor: { name: string; count: number; converted: number }[];
}

export interface DashboardStats {
  vehicles: { total: number; inStock: number; reserved: number; sold: number };
  sales: { thisMonth: number; lastMonth: number; changePercent: number };
  revenue: { thisMonth: number; lastMonth: number };
  leads: { total: number; newThisMonth: number };
  pipeline: { totalDeals: number; totalValue: number };
  tasks: { pending: number; overdue: number };
}

// ---------------------------------------------------------------------------
// 1. getSalesReport
// ---------------------------------------------------------------------------

export async function getSalesReport(
  params: SalesReportParams = {}
): Promise<SalesReport> {
  const { startDate, endDate, advisorId } = params;

  // Build where clause for sold vehicles
  const where: Prisma.VehicleWhereInput = {
    status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
  };

  if (startDate || endDate) {
    where.updatedAt = {};
    if (startDate) where.updatedAt.gte = startDate;
    if (endDate) where.updatedAt.lte = endDate;
  }

  // If filtering by advisor, join through deals
  if (advisorId) {
    where.deals = {
      some: { advisorId },
    };
  }

  // Fetch all sold vehicles with their deal and advisor info
  const soldVehicles = await prisma.vehicle.findMany({
    where,
    select: {
      id: true,
      brand: true,
      sellingPrice: true,
      updatedAt: true,
      deals: {
        select: {
          advisorId: true,
          advisor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        take: 1,
      },
    },
  });

  const totalSales = soldVehicles.length;
  const totalRevenue = soldVehicles.reduce(
    (sum, v) => sum + Number(v.sellingPrice ?? 0),
    0
  );
  const averagePrice = totalSales > 0 ? totalRevenue / totalSales : 0;

  // --- salesByMonth ---
  const monthMap = new Map<string, { count: number; revenue: number }>();
  for (const v of soldVehicles) {
    const d = v.updatedAt;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthMap.get(key) ?? { count: 0, revenue: 0 };
    entry.count++;
    entry.revenue += Number(v.sellingPrice ?? 0);
    monthMap.set(key, entry);
  }
  const salesByMonth = Array.from(monthMap.entries())
    .map(([month, data]) => ({ month, ...data }))
    .sort((a, b) => a.month.localeCompare(b.month));

  // --- salesByBrand ---
  const brandMap = new Map<string, { count: number; revenue: number }>();
  for (const v of soldVehicles) {
    const entry = brandMap.get(v.brand) ?? { count: 0, revenue: 0 };
    entry.count++;
    entry.revenue += Number(v.sellingPrice ?? 0);
    brandMap.set(v.brand, entry);
  }
  const salesByBrand = Array.from(brandMap.entries())
    .map(([brand, data]) => ({ brand, ...data }))
    .sort((a, b) => b.revenue - a.revenue);

  // --- salesByAdvisor ---
  const advisorMap = new Map<string, { name: string; count: number; revenue: number }>();
  for (const v of soldVehicles) {
    const deal = v.deals[0];
    if (!deal?.advisor) continue;
    const advisor = deal.advisor;
    const entry = advisorMap.get(advisor.id) ?? {
      name: `${advisor.firstName} ${advisor.lastName}`,
      count: 0,
      revenue: 0,
    };
    entry.count++;
    entry.revenue += Number(v.sellingPrice ?? 0);
    advisorMap.set(advisor.id, entry);
  }
  const salesByAdvisor = Array.from(advisorMap.entries())
    .map(([advisorId, data]) => ({ advisorId, ...data }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    totalSales,
    totalRevenue,
    averagePrice,
    salesByMonth,
    salesByBrand,
    salesByAdvisor,
  };
}

// ---------------------------------------------------------------------------
// 2. getInventoryReport
// ---------------------------------------------------------------------------

export async function getInventoryReport(): Promise<InventoryReport> {
  const now = new Date();
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);

  const [
    totalVehicles,
    stockValueResult,
    statusGroups,
    categoryGroups,
    fuelTypeGroups,
    stockVehicles,
    slowMovers,
  ] = await Promise.all([
    // Total vehicles (non-sold/delivered)
    prisma.vehicle.count({
      where: {
        status: {
          notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
        },
      },
    }),

    // Total stock value
    prisma.vehicle.aggregate({
      where: {
        status: {
          notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
        },
      },
      _sum: { sellingPrice: true },
    }),

    // Group by status
    prisma.vehicle.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),

    // Group by category
    prisma.vehicle.groupBy({
      by: ["categoryId"],
      where: {
        status: {
          notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
        },
      },
      _count: { _all: true },
    }),

    // Group by fuel type
    prisma.vehicle.groupBy({
      by: ["fuelType"],
      where: {
        status: {
          notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
        },
      },
      _count: { _all: true },
    }),

    // All stock vehicles for average days calculation
    prisma.vehicle.findMany({
      where: { status: VehicleStatus.STOCK },
      select: { createdAt: true },
    }),

    // Slow movers: in STOCK for >90 days
    prisma.vehicle.findMany({
      where: {
        status: VehicleStatus.STOCK,
        createdAt: { lte: ninetyDaysAgo },
      },
      include: {
        category: true,
        photos: {
          where: { isMain: true },
          take: 1,
        },
      },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  // Build byStatus
  const byStatus = statusGroups.map((g) => ({
    status: g.status,
    count: g._count._all,
  }));

  // Build byCategory - resolve category names
  const categoryIds = categoryGroups.map((g) => g.categoryId);
  const categoryRecords = await prisma.vehicleCategory.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  });
  const categoryNameMap = new Map(categoryRecords.map((c) => [c.id, c.name]));

  const byCategory = categoryGroups.map((g) => ({
    category: categoryNameMap.get(g.categoryId) ?? g.categoryId,
    count: g._count._all,
  }));

  // Build byFuelType
  const byFuelType = fuelTypeGroups.map((g) => ({
    fuelType: g.fuelType,
    count: g._count._all,
  }));

  // Average days in stock
  let averageDaysInStock = 0;
  if (stockVehicles.length > 0) {
    const totalDays = stockVehicles.reduce((sum, v) => {
      const diffMs = now.getTime() - v.createdAt.getTime();
      return sum + diffMs / (1000 * 60 * 60 * 24);
    }, 0);
    averageDaysInStock = Math.round(totalDays / stockVehicles.length);
  }

  return {
    totalVehicles,
    totalStockValue: Number(stockValueResult._sum.sellingPrice ?? 0),
    byStatus,
    byCategory,
    byFuelType,
    averageDaysInStock,
    slowMovers,
  };
}

// ---------------------------------------------------------------------------
// 3. getFinancialOverview
// ---------------------------------------------------------------------------

export async function getFinancialOverview(
  params: FinancialOverviewParams = {}
): Promise<FinancialOverview> {
  const { startDate, endDate } = params;

  // Build date filter for financial entries
  const dateFilter: Prisma.VehicleFinancialWhereInput = {};
  if (startDate || endDate) {
    dateFilter.date = {};
    if (startDate) dateFilter.date.gte = startDate;
    if (endDate) dateFilter.date.lte = endDate;
  }

  // Fetch all financial entries in the period
  const financials = await prisma.vehicleFinancial.findMany({
    where: dateFilter,
    select: {
      vehicleId: true,
      amount: true,
      isExpense: true,
      date: true,
    },
  });

  // Calculate totals
  let totalRevenue = 0;
  let totalExpenses = 0;

  for (const f of financials) {
    const amount = Number(f.amount);
    if (f.isExpense) {
      totalExpenses += amount;
    } else {
      totalRevenue += amount;
    }
  }

  const netProfit = totalRevenue - totalExpenses;

  // --- monthlyData ---
  const monthlyMap = new Map<string, { revenue: number; expenses: number }>();
  for (const f of financials) {
    const d = f.date;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthlyMap.get(key) ?? { revenue: 0, expenses: 0 };
    const amount = Number(f.amount);
    if (f.isExpense) {
      entry.expenses += amount;
    } else {
      entry.revenue += amount;
    }
    monthlyMap.set(key, entry);
  }

  const monthlyData = Array.from(monthlyMap.entries())
    .map(([month, data]) => ({
      month,
      revenue: data.revenue,
      expenses: data.expenses,
      profit: data.revenue - data.expenses,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  // --- vehicleMargins ---
  // Fetch sold vehicles with their financials and pricing
  const soldVehicles = await prisma.vehicle.findMany({
    where: {
      status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
    },
    select: {
      id: true,
      brand: true,
      model: true,
      year: true,
      purchasePrice: true,
      sellingPrice: true,
      financials: {
        where: { isExpense: true },
        select: { amount: true },
      },
    },
  });

  const vehicleMargins = soldVehicles.map((v) => {
    const purchasePrice = Number(v.purchasePrice ?? 0);
    const sellingPrice = Number(v.sellingPrice ?? 0);
    const totalVehicleExpenses = v.financials.reduce(
      (sum, f) => sum + Number(f.amount),
      0
    );
    const totalCost = purchasePrice + totalVehicleExpenses;
    const margin = sellingPrice - totalCost;
    const marginPercent = totalCost > 0 ? (margin / totalCost) * 100 : 0;

    return {
      vehicleId: v.id,
      brand: v.brand,
      model: v.model,
      year: v.year,
      purchasePrice,
      totalExpenses: totalVehicleExpenses,
      sellingPrice,
      margin,
      marginPercent: Math.round(marginPercent * 100) / 100,
    };
  });

  return {
    totalRevenue,
    totalExpenses,
    netProfit,
    monthlyData,
    vehicleMargins,
  };
}

// ---------------------------------------------------------------------------
// 4. getLeadReport
// ---------------------------------------------------------------------------

export async function getLeadReport(
  params: LeadReportParams = {}
): Promise<LeadReport> {
  const { startDate, endDate } = params;

  const where: Prisma.LeadWhereInput = {};
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = startDate;
    if (endDate) where.createdAt.lte = endDate;
  }

  // Fetch all leads in the period with their assigned advisor
  const leads = await prisma.lead.findMany({
    where,
    select: {
      id: true,
      source: true,
      score: true,
      status: true,
      assignedToId: true,
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
    },
  });

  const totalLeads = leads.length;
  const convertedLeads = leads.filter(
    (l) => l.status === LeadStatus.CONVERTED
  ).length;
  const conversionRate =
    totalLeads > 0
      ? Math.round((convertedLeads / totalLeads) * 10000) / 100
      : 0;

  // --- bySource ---
  const sourceMap = new Map<string, number>();
  for (const l of leads) {
    sourceMap.set(l.source, (sourceMap.get(l.source) ?? 0) + 1);
  }
  const bySource = Array.from(sourceMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  // --- byScore ---
  const scoreMap = new Map<string, number>();
  for (const l of leads) {
    scoreMap.set(l.score, (scoreMap.get(l.score) ?? 0) + 1);
  }
  const byScore = Array.from(scoreMap.entries())
    .map(([score, count]) => ({ score, count }))
    .sort((a, b) => b.count - a.count);

  // --- byAdvisor ---
  const advisorMap = new Map<
    string,
    { name: string; count: number; converted: number }
  >();
  for (const l of leads) {
    if (!l.assignedTo) continue;
    const key = l.assignedTo.id;
    const entry = advisorMap.get(key) ?? {
      name: `${l.assignedTo.firstName} ${l.assignedTo.lastName}`,
      count: 0,
      converted: 0,
    };
    entry.count++;
    if (l.status === LeadStatus.CONVERTED) {
      entry.converted++;
    }
    advisorMap.set(key, entry);
  }
  const byAdvisor = Array.from(advisorMap.values()).sort(
    (a, b) => b.count - a.count
  );

  return {
    totalLeads,
    convertedLeads,
    conversionRate,
    bySource,
    byScore,
    byAdvisor,
  };
}

// ---------------------------------------------------------------------------
// 5. getDashboardStats
// ---------------------------------------------------------------------------

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(startOfThisMonth.getTime() - 1);

  const [
    totalVehicles,
    inStockCount,
    reservedCount,
    soldCount,
    salesThisMonth,
    salesLastMonth,
    revenueThisMonthResult,
    revenueLastMonthResult,
    totalLeads,
    newLeadsThisMonth,
    totalActiveDeals,
    pipelineValueResult,
    pendingTasks,
    overdueTasks,
  ] = await Promise.all([
    // --- Vehicles ---
    prisma.vehicle.count(),

    prisma.vehicle.count({
      where: { status: VehicleStatus.STOCK },
    }),

    prisma.vehicle.count({
      where: { status: VehicleStatus.RESERVED },
    }),

    prisma.vehicle.count({
      where: { status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] } },
    }),

    // --- Sales this month ---
    prisma.vehicle.count({
      where: {
        status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
        updatedAt: { gte: startOfThisMonth },
      },
    }),

    // --- Sales last month ---
    prisma.vehicle.count({
      where: {
        status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
        updatedAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
    }),

    // --- Revenue this month ---
    prisma.vehicle.aggregate({
      where: {
        status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
        updatedAt: { gte: startOfThisMonth },
      },
      _sum: { sellingPrice: true },
    }),

    // --- Revenue last month ---
    prisma.vehicle.aggregate({
      where: {
        status: { in: [VehicleStatus.SOLD, VehicleStatus.DELIVERED] },
        updatedAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
      _sum: { sellingPrice: true },
    }),

    // --- Leads ---
    prisma.lead.count(),

    prisma.lead.count({
      where: { createdAt: { gte: startOfThisMonth } },
    }),

    // --- Pipeline ---
    prisma.deal.count({
      where: { stage: { isClosed: false } },
    }),

    prisma.deal.aggregate({
      where: { stage: { isClosed: false } },
      _sum: { value: true },
    }),

    // --- Tasks ---
    prisma.task.count({
      where: {
        status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
      },
    }),

    prisma.task.count({
      where: {
        status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
        dueDate: { lt: now },
      },
    }),
  ]);

  // Calculate sales change percent
  const changePercent =
    salesLastMonth > 0
      ? Math.round(((salesThisMonth - salesLastMonth) / salesLastMonth) * 10000) / 100
      : salesThisMonth > 0
        ? 100
        : 0;

  return {
    vehicles: {
      total: totalVehicles,
      inStock: inStockCount,
      reserved: reservedCount,
      sold: soldCount,
    },
    sales: {
      thisMonth: salesThisMonth,
      lastMonth: salesLastMonth,
      changePercent,
    },
    revenue: {
      thisMonth: Number(revenueThisMonthResult._sum.sellingPrice ?? 0),
      lastMonth: Number(revenueLastMonthResult._sum.sellingPrice ?? 0),
    },
    leads: {
      total: totalLeads,
      newThisMonth: newLeadsThisMonth,
    },
    pipeline: {
      totalDeals: totalActiveDeals,
      totalValue: Number(pipelineValueResult._sum.value ?? 0),
    },
    tasks: {
      pending: pendingTasks,
      overdue: overdueTasks,
    },
  };
}
