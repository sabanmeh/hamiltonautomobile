import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GetDocumentsParams {
  categoryId?: string;
  clientId?: string;
  vehicleId?: string;
  dealId?: string;
  search?: string;
  page?: number;
  perPage?: number;
}

export type DocumentListItem = Prisma.DocumentGetPayload<{
  include: {
    category: true;
    uploadedBy: true;
    client: { select: { id: true; firstName: true; lastName: true; companyName: true } };
    vehicle: { select: { id: true; brand: true; model: true; year: true } };
    deal: { select: { id: true; title: true } };
  };
}>;

export interface GetDocumentsResult {
  documents: DocumentListItem[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface DocumentStats {
  totalDocuments: number;
  totalSize: number;
  categoryCounts: Record<string, number>;
}

// ---------------------------------------------------------------------------
// 1. getDocuments - paginated, filterable document list
// ---------------------------------------------------------------------------

export async function getDocuments(
  params: GetDocumentsParams = {}
): Promise<GetDocumentsResult> {
  const {
    categoryId,
    clientId,
    vehicleId,
    dealId,
    search,
    page = 1,
    perPage = 20,
  } = params;

  const where: Prisma.DocumentWhereInput = {};

  if (categoryId) {
    where.categoryId = categoryId;
  }

  if (clientId) {
    where.clientId = clientId;
  }

  if (vehicleId) {
    where.vehicleId = vehicleId;
  }

  if (dealId) {
    where.dealId = dealId;
  }

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  const skip = (page - 1) * perPage;

  const [documents, total] = await Promise.all([
    prisma.document.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: perPage,
      include: {
        category: true,
        uploadedBy: true,
        client: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            companyName: true,
          },
        },
        vehicle: {
          select: {
            id: true,
            brand: true,
            model: true,
            year: true,
          },
        },
        deal: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    }),
    prisma.document.count({ where }),
  ]);

  return {
    documents,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  };
}

// ---------------------------------------------------------------------------
// 2. getDocumentById - full document with all relations
// ---------------------------------------------------------------------------

export async function getDocumentById(id: string) {
  const document = await prisma.document.findUnique({
    where: { id },
    include: {
      category: true,
      uploadedBy: true,
      client: true,
      vehicle: true,
      deal: {
        include: {
          client: true,
          stage: true,
        },
      },
    },
  });

  return document;
}

// ---------------------------------------------------------------------------
// 3. getDocumentCategories - all categories ordered by sortOrder
// ---------------------------------------------------------------------------

export async function getDocumentCategories() {
  return prisma.documentCategory.findMany({
    orderBy: { sortOrder: "asc" },
  });
}

// ---------------------------------------------------------------------------
// 4. getDocumentStats - aggregate statistics
// ---------------------------------------------------------------------------

export async function getDocumentStats(): Promise<DocumentStats> {
  const [totalDocuments, sizeResult, categories] = await Promise.all([
    prisma.document.count(),

    prisma.document.aggregate({
      _sum: { sizeBytes: true },
    }),

    prisma.document.groupBy({
      by: ["categoryId"],
      _count: { _all: true },
    }),
  ]);

  // Fetch category names to build a readable map
  const categoryIds = categories.map((c) => c.categoryId);
  const categoryRecords = await prisma.documentCategory.findMany({
    where: { id: { in: categoryIds } },
    select: { id: true, name: true },
  });

  const categoryNameMap = new Map(
    categoryRecords.map((c) => [c.id, c.name])
  );

  const categoryCounts: Record<string, number> = {};
  for (const group of categories) {
    const name = categoryNameMap.get(group.categoryId) ?? group.categoryId;
    categoryCounts[name] = group._count._all;
  }

  return {
    totalDocuments,
    totalSize: sizeResult._sum.sizeBytes ?? 0,
    categoryCounts,
  };
}
