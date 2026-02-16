import { prisma } from "@/lib/prisma";
import { VehicleStatus } from "@/generated/prisma/enums";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface VehiclePnL {
  vehicleId: string;
  brand: string;
  model: string;
  year: number;
  purchasePrice: number;
  sellingPrice: number;
  entries: {
    id: string;
    type: string;
    description: string;
    amount: number;
    isExpense: boolean;
    date: Date;
    receiptUrl: string | null;
  }[];
  totalExpenses: number;
  totalIncome: number;
  totalCost: number;
  margin: number;
  marginPercent: number;
}

export interface TreasuryOverview {
  totalStockValue: number;
  totalSellingValue: number;
  outstandingPayments: number;
  monthlyCashflow: {
    month: string;
    inflow: number;
    outflow: number;
    net: number;
  }[];
}

export interface ConsignmentVehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  status: string;
  sellingPrice: number;
  consignmentFeePercent: number;
  consignmentStartDate: Date | null;
  consignmentEndDate: Date | null;
  owner: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    companyName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
  daysListed: number;
  estimatedFee: number;
}

export interface ConsignmentReport {
  totalVehicles: number;
  totalEstimatedFees: number;
  vehicles: ConsignmentVehicle[];
}

// ---------------------------------------------------------------------------
// 1. getVehiclePnL - Profit & Loss for a single vehicle
// ---------------------------------------------------------------------------

export async function getVehiclePnL(vehicleId: string): Promise<VehiclePnL> {
  const vehicle = await prisma.vehicle.findUniqueOrThrow({
    where: { id: vehicleId },
    select: {
      id: true,
      brand: true,
      model: true,
      year: true,
      purchasePrice: true,
      sellingPrice: true,
      financials: {
        orderBy: { date: "desc" },
        select: {
          id: true,
          type: true,
          description: true,
          amount: true,
          isExpense: true,
          date: true,
          receiptUrl: true,
        },
      },
    },
  });

  const purchasePrice = Number(vehicle.purchasePrice ?? 0);
  const sellingPrice = Number(vehicle.sellingPrice ?? 0);

  const entries = vehicle.financials.map((f) => ({
    ...f,
    amount: Number(f.amount),
  }));

  const totalExpenses = entries
    .filter((e) => e.isExpense)
    .reduce((sum, e) => sum + e.amount, 0);

  const totalIncome = entries
    .filter((e) => !e.isExpense)
    .reduce((sum, e) => sum + e.amount, 0);

  // Total cost = purchase price + expenses
  const totalCost = purchasePrice + totalExpenses;

  // Margin = selling price (+ non-expense income) - total cost
  const effectiveRevenue = sellingPrice + totalIncome;
  const margin = effectiveRevenue - totalCost;
  const marginPercent =
    totalCost > 0 ? Math.round((margin / totalCost) * 10000) / 100 : 0;

  return {
    vehicleId: vehicle.id,
    brand: vehicle.brand,
    model: vehicle.model,
    year: vehicle.year,
    purchasePrice,
    sellingPrice,
    entries,
    totalExpenses,
    totalIncome,
    totalCost,
    margin,
    marginPercent,
  };
}

// ---------------------------------------------------------------------------
// 2. getTreasuryOverview
// ---------------------------------------------------------------------------

export async function getTreasuryOverview(): Promise<TreasuryOverview> {
  // Stock value = sum of purchasePrice for unsold vehicles
  const [stockValueResult, sellingValueResult, reservedDealsValue, financials] =
    await Promise.all([
      prisma.vehicle.aggregate({
        where: {
          status: {
            notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
          },
        },
        _sum: { purchasePrice: true },
      }),

      // Total selling value for unsold vehicles
      prisma.vehicle.aggregate({
        where: {
          status: {
            notIn: [VehicleStatus.SOLD, VehicleStatus.DELIVERED],
          },
        },
        _sum: { sellingPrice: true },
      }),

      // Outstanding payments: sum of deal values for reserved vehicles (deals not closed/won)
      prisma.deal.aggregate({
        where: {
          vehicle: {
            status: VehicleStatus.RESERVED,
          },
          stage: {
            isClosed: false,
          },
        },
        _sum: { value: true },
      }),

      // All financial entries for cashflow (last 12 months)
      prisma.vehicleFinancial.findMany({
        where: {
          date: {
            gte: new Date(
              new Date().getFullYear() - 1,
              new Date().getMonth(),
              1
            ),
          },
        },
        select: {
          amount: true,
          isExpense: true,
          date: true,
        },
        orderBy: { date: "asc" },
      }),
    ]);

  // Build monthly cashflow
  const monthlyMap = new Map<
    string,
    { inflow: number; outflow: number }
  >();

  for (const f of financials) {
    const d = f.date;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = monthlyMap.get(key) ?? { inflow: 0, outflow: 0 };
    const amount = Number(f.amount);
    if (f.isExpense) {
      entry.outflow += amount;
    } else {
      entry.inflow += amount;
    }
    monthlyMap.set(key, entry);
  }

  const monthlyCashflow = Array.from(monthlyMap.entries())
    .map(([month, data]) => ({
      month,
      inflow: data.inflow,
      outflow: data.outflow,
      net: data.inflow - data.outflow,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  return {
    totalStockValue: Number(stockValueResult._sum.purchasePrice ?? 0),
    totalSellingValue: Number(sellingValueResult._sum.sellingPrice ?? 0),
    outstandingPayments: Number(reservedDealsValue._sum.value ?? 0),
    monthlyCashflow,
  };
}

// ---------------------------------------------------------------------------
// 3. getConsignmentReport
// ---------------------------------------------------------------------------

export async function getConsignmentReport(): Promise<ConsignmentReport> {
  const now = new Date();

  const vehicles = await prisma.vehicle.findMany({
    where: {
      isConsignment: true,
    },
    select: {
      id: true,
      brand: true,
      model: true,
      year: true,
      status: true,
      sellingPrice: true,
      consignmentFeePercent: true,
      consignmentStartDate: true,
      consignmentEndDate: true,
      consignor: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          companyName: true,
          email: true,
          phone: true,
        },
      },
    },
    orderBy: { consignmentStartDate: "desc" },
  });

  const consignmentVehicles: ConsignmentVehicle[] = vehicles.map((v) => {
    const sellingPrice = Number(v.sellingPrice ?? 0);
    const feePercent = Number(v.consignmentFeePercent ?? 0);
    const estimatedFee = (sellingPrice * feePercent) / 100;

    // Calculate days listed
    const startDate = v.consignmentStartDate ?? new Date();
    const daysListed = Math.max(
      0,
      Math.floor(
        (now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      )
    );

    return {
      id: v.id,
      brand: v.brand,
      model: v.model,
      year: v.year,
      status: v.status,
      sellingPrice,
      consignmentFeePercent: feePercent,
      consignmentStartDate: v.consignmentStartDate,
      consignmentEndDate: v.consignmentEndDate,
      owner: v.consignor,
      daysListed,
      estimatedFee,
    };
  });

  const totalEstimatedFees = consignmentVehicles.reduce(
    (sum, v) => sum + v.estimatedFee,
    0
  );

  return {
    totalVehicles: consignmentVehicles.length,
    totalEstimatedFees,
    vehicles: consignmentVehicles,
  };
}
