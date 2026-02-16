import { prisma } from "@/lib/prisma";
import {
  VehicleStatus,
  FuelType,
  TransmissionType,
} from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GetVehiclesParams {
  page?: number;
  perPage?: number;
  search?: string;
  brand?: string;
  status?: VehicleStatus[];
  fuelType?: FuelType[];
  transmission?: TransmissionType[];
  categoryId?: string;
  yearMin?: number;
  yearMax?: number;
  priceMin?: number;
  priceMax?: number;
  mileageMin?: number;
  mileageMax?: number;
  isPublished?: boolean;
  isFeatured?: boolean;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export type VehicleListItem = Prisma.VehicleGetPayload<{
  include: {
    category: true;
    photos: true;
    _count: { select: { photos: true } };
  };
}>;

export interface GetVehiclesResult {
  vehicles: VehicleListItem[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface VehicleStats {
  totalInStock: number;
  totalReserved: number;
  soldThisMonth: number;
  totalValue: number;
  avgDaysInStock: number;
}

// ---------------------------------------------------------------------------
// 1. getVehicles – paginated, filterable vehicle list
// ---------------------------------------------------------------------------

export async function getVehicles(
  params: GetVehiclesParams = {}
): Promise<GetVehiclesResult> {
  const {
    page = 1,
    perPage = 20,
    search,
    brand,
    status,
    fuelType,
    transmission,
    categoryId,
    yearMin,
    yearMax,
    priceMin,
    priceMax,
    mileageMin,
    mileageMax,
    isPublished,
    isFeatured,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = params;

  const where: Prisma.VehicleWhereInput = {};

  // Full-text search across brand, model, variant (case-insensitive)
  if (search) {
    where.OR = [
      { brand: { contains: search, mode: "insensitive" } },
      { model: { contains: search, mode: "insensitive" } },
      { variant: { contains: search, mode: "insensitive" } },
    ];
  }

  if (brand) {
    where.brand = { equals: brand, mode: "insensitive" };
  }

  if (status && status.length > 0) {
    where.status = { in: status };
  }

  if (fuelType && fuelType.length > 0) {
    where.fuelType = { in: fuelType };
  }

  if (transmission && transmission.length > 0) {
    where.transmission = { in: transmission };
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (yearMin !== undefined || yearMax !== undefined) {
    where.year = {};
    if (yearMin !== undefined) where.year.gte = yearMin;
    if (yearMax !== undefined) where.year.lte = yearMax;
  }

  if (priceMin !== undefined || priceMax !== undefined) {
    where.sellingPrice = {};
    if (priceMin !== undefined) where.sellingPrice.gte = priceMin;
    if (priceMax !== undefined) where.sellingPrice.lte = priceMax;
  }

  if (mileageMin !== undefined || mileageMax !== undefined) {
    where.mileage = {};
    if (mileageMin !== undefined) where.mileage.gte = mileageMin;
    if (mileageMax !== undefined) where.mileage.lte = mileageMax;
  }

  if (isPublished !== undefined) {
    where.isPublished = isPublished;
  }

  if (isFeatured !== undefined) {
    where.isFeatured = isFeatured;
  }

  // Build orderBy – support dot-notation for related sorts if needed
  const orderBy: Prisma.VehicleOrderByWithRelationInput = {
    [sortBy]: sortOrder,
  };

  const skip = (page - 1) * perPage;

  const [vehicles, total] = await Promise.all([
    prisma.vehicle.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      include: {
        category: true,
        photos: {
          where: { isMain: true },
          take: 1,
          orderBy: { sortOrder: "asc" },
        },
        _count: {
          select: { photos: true },
        },
      },
    }),
    prisma.vehicle.count({ where }),
  ]);

  // If no main photo was found for a vehicle, fall back to the first photo
  const vehiclesWithPhotos = await Promise.all(
    vehicles.map(async (vehicle) => {
      if (vehicle.photos.length === 0) {
        const fallbackPhoto = await prisma.vehiclePhoto.findFirst({
          where: { vehicleId: vehicle.id },
          orderBy: { sortOrder: "asc" },
        });
        return {
          ...vehicle,
          photos: fallbackPhoto ? [fallbackPhoto] : [],
        };
      }
      return vehicle;
    })
  );

  return {
    vehicles: vehiclesWithPhotos,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  };
}

// ---------------------------------------------------------------------------
// 2. getVehicleById – full vehicle with all relations
// ---------------------------------------------------------------------------

export async function getVehicleById(id: string) {
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: {
      category: true,
      photos: {
        orderBy: { sortOrder: "asc" },
      },
      statusHistory: {
        orderBy: { changedAt: "desc" },
      },
      financials: {
        orderBy: { date: "desc" },
      },
      tags: {
        include: { tag: true },
      },
      deals: {
        include: {
          client: true,
          stage: true,
        },
      },
      _count: {
        select: {
          photos: true,
          deals: true,
          financials: true,
          documents: true,
          leads: true,
          appointments: true,
        },
      },
    },
  });

  return vehicle;
}

// ---------------------------------------------------------------------------
// 3. getVehicleBySlug – for public pages (published only)
// ---------------------------------------------------------------------------

export async function getVehicleBySlug(slug: string) {
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      slug,
      isPublished: true,
    },
    include: {
      category: true,
      photos: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return vehicle;
}

// ---------------------------------------------------------------------------
// 4. getVehicleStats – dashboard KPI data
// ---------------------------------------------------------------------------

export async function getVehicleStats(): Promise<VehicleStats> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalInStock,
    totalReserved,
    soldThisMonth,
    totalValueResult,
    stockVehicles,
  ] = await Promise.all([
    // Count vehicles with status STOCK
    prisma.vehicle.count({
      where: { status: VehicleStatus.STOCK },
    }),

    // Count vehicles with status RESERVED
    prisma.vehicle.count({
      where: { status: VehicleStatus.RESERVED },
    }),

    // Count vehicles sold this month
    prisma.vehicle.count({
      where: {
        status: VehicleStatus.SOLD,
        updatedAt: { gte: startOfMonth },
      },
    }),

    // Sum of selling prices for STOCK and RESERVED vehicles
    prisma.vehicle.aggregate({
      where: {
        status: { in: [VehicleStatus.STOCK, VehicleStatus.RESERVED] },
      },
      _sum: { sellingPrice: true },
    }),

    // Fetch STOCK vehicles to compute average days in stock
    prisma.vehicle.findMany({
      where: { status: VehicleStatus.STOCK },
      select: { createdAt: true },
    }),
  ]);

  // Calculate average days in stock
  let avgDaysInStock = 0;
  if (stockVehicles.length > 0) {
    const totalDays = stockVehicles.reduce((sum, v) => {
      const diffMs = now.getTime() - v.createdAt.getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return sum + diffDays;
    }, 0);
    avgDaysInStock = Math.round(totalDays / stockVehicles.length);
  }

  return {
    totalInStock,
    totalReserved,
    soldThisMonth,
    totalValue: Number(totalValueResult._sum.sellingPrice ?? 0),
    avgDaysInStock,
  };
}

// ---------------------------------------------------------------------------
// 5. getVehicleCategories – all categories ordered by sortOrder
// ---------------------------------------------------------------------------

export async function getVehicleCategories() {
  return prisma.vehicleCategory.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

// ---------------------------------------------------------------------------
// 6. getRecentVehicleActivity – recent activity logs for vehicles
// ---------------------------------------------------------------------------

export async function getRecentVehicleActivity(limit = 10) {
  return prisma.activityLog.findMany({
    where: { entityType: "vehicle" },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}
