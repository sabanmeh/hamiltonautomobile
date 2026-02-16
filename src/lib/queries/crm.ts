import { prisma } from "@/lib/prisma";
import {
  ClientType,
  LeadStatus,
  LeadScore,
  LeadSource,
} from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

// ---------------------------------------------------------------------------
// Types – Clients
// ---------------------------------------------------------------------------

export interface GetClientsParams {
  page?: number;
  perPage?: number;
  search?: string;
  type?: ClientType;
  canton?: string;
  source?: string;
  sortBy?: "lastName" | "createdAt" | "email";
  sortOrder?: "asc" | "desc";
}

export interface GetClientsResult {
  clients: Prisma.ClientGetPayload<{
    include: {
      _count: {
        select: { leads: true; deals: true; documents: true };
      };
    };
  }>[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Types – Leads
// ---------------------------------------------------------------------------

export interface GetLeadsParams {
  page?: number;
  perPage?: number;
  search?: string;
  status?: LeadStatus;
  score?: LeadScore;
  source?: LeadSource;
  assignedToId?: string;
  sortBy?: "createdAt" | "score" | "status";
  sortOrder?: "asc" | "desc";
}

export interface GetLeadsResult {
  leads: Prisma.LeadGetPayload<{
    include: {
      client: true;
      vehicleOfInterest: true;
      assignedTo: true;
    };
  }>[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Types – Deals
// ---------------------------------------------------------------------------

export interface GetDealsParams {
  page?: number;
  perPage?: number;
  search?: string;
  stageId?: string;
  advisorId?: string;
  clientId?: string;
  sortBy?: "createdAt" | "value" | "probability";
  sortOrder?: "asc" | "desc";
}

export interface GetDealsResult {
  deals: Prisma.DealGetPayload<{
    include: {
      client: true;
      vehicle: true;
      stage: true;
      advisor: true;
      _count: { select: { documents: true } };
    };
  }>[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// ---------------------------------------------------------------------------
// Types – Stats
// ---------------------------------------------------------------------------

export interface CrmStats {
  totalClients: number;
  totalLeads: number;
  newLeadsThisMonth: number;
  hotLeads: number;
  activeDeals: number;
  totalPipelineValue: number;
}

// ---------------------------------------------------------------------------
// 1. getClients – paginated, filterable client list
// ---------------------------------------------------------------------------

export async function getClients(
  params: GetClientsParams = {}
): Promise<GetClientsResult> {
  const {
    page = 1,
    perPage = 20,
    search,
    type,
    canton,
    source,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = params;

  const where: Prisma.ClientWhereInput = {};

  // Full-text search across name, email, phone (case-insensitive)
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { companyName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
      { mobile: { contains: search, mode: "insensitive" } },
    ];
  }

  if (type) {
    where.type = type;
  }

  if (canton) {
    where.canton = { equals: canton, mode: "insensitive" };
  }

  if (source) {
    where.source = { equals: source, mode: "insensitive" };
  }

  const orderBy: Prisma.ClientOrderByWithRelationInput = {
    [sortBy]: sortOrder,
  };

  const skip = (page - 1) * perPage;

  const [clients, total] = await Promise.all([
    prisma.client.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      include: {
        _count: {
          select: {
            leads: true,
            deals: true,
            documents: true,
          },
        },
      },
    }),
    prisma.client.count({ where }),
  ]);

  return {
    clients,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  };
}

// ---------------------------------------------------------------------------
// 2. getClientById – full client with ALL relations
// ---------------------------------------------------------------------------

export async function getClientById(id: string) {
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      leads: {
        include: {
          vehicleOfInterest: true,
          assignedTo: true,
        },
        orderBy: { createdAt: "desc" },
      },
      deals: {
        include: {
          stage: true,
          vehicle: true,
          advisor: true,
        },
        orderBy: { createdAt: "desc" },
      },
      documents: {
        include: {
          category: true,
        },
        orderBy: { createdAt: "desc" },
      },
      appointments: {
        include: {
          type: true,
        },
        orderBy: { startTime: "desc" },
      },
      notes: {
        include: {
          author: true,
        },
        orderBy: { createdAt: "desc" },
      },
      emails: {
        orderBy: { createdAt: "desc" },
      },
      tags: {
        include: {
          tag: true,
        },
      },
      _count: {
        select: {
          leads: true,
          deals: true,
          documents: true,
          appointments: true,
          notes: true,
          emails: true,
          tags: true,
          consignmentVehicles: true,
        },
      },
    },
  });

  return client;
}

// ---------------------------------------------------------------------------
// 3. getLeads – paginated, filterable lead list
// ---------------------------------------------------------------------------

export async function getLeads(
  params: GetLeadsParams = {}
): Promise<GetLeadsResult> {
  const {
    page = 1,
    perPage = 20,
    search,
    status,
    score,
    source,
    assignedToId,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = params;

  const where: Prisma.LeadWhereInput = {};

  // Full-text search across name, email (case-insensitive)
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: "insensitive" } },
      { lastName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (score) {
    where.score = score;
  }

  if (source) {
    where.source = source;
  }

  if (assignedToId) {
    where.assignedToId = assignedToId;
  }

  const orderBy: Prisma.LeadOrderByWithRelationInput = {
    [sortBy]: sortOrder,
  };

  const skip = (page - 1) * perPage;

  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      include: {
        client: true,
        vehicleOfInterest: true,
        assignedTo: true,
      },
    }),
    prisma.lead.count({ where }),
  ]);

  return {
    leads,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  };
}

// ---------------------------------------------------------------------------
// 4. getLeadById – full lead with all relations
// ---------------------------------------------------------------------------

export async function getLeadById(id: string) {
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: {
      client: true,
      vehicleOfInterest: true,
      assignedTo: true,
      deal: true,
      tags: {
        include: {
          tag: true,
        },
      },
      notes: {
        include: {
          author: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return lead;
}

// ---------------------------------------------------------------------------
// 5. getDeals – paginated, filterable deal list
// ---------------------------------------------------------------------------

export async function getDeals(
  params: GetDealsParams = {}
): Promise<GetDealsResult> {
  const {
    page = 1,
    perPage = 20,
    search,
    stageId,
    advisorId,
    clientId,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = params;

  const where: Prisma.DealWhereInput = {};

  // Full-text search across title (case-insensitive)
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
    ];
  }

  if (stageId) {
    where.stageId = stageId;
  }

  if (advisorId) {
    where.advisorId = advisorId;
  }

  if (clientId) {
    where.clientId = clientId;
  }

  const orderBy: Prisma.DealOrderByWithRelationInput = {
    [sortBy]: sortOrder,
  };

  const skip = (page - 1) * perPage;

  const [deals, total] = await Promise.all([
    prisma.deal.findMany({
      where,
      orderBy,
      skip,
      take: perPage,
      include: {
        client: true,
        vehicle: true,
        stage: true,
        advisor: true,
        _count: {
          select: {
            documents: true,
          },
        },
      },
    }),
    prisma.deal.count({ where }),
  ]);

  return {
    deals,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  };
}

// ---------------------------------------------------------------------------
// 6. getDealById – full deal with all relations
// ---------------------------------------------------------------------------

export async function getDealById(id: string) {
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      client: true,
      vehicle: true,
      stage: true,
      advisor: true,
      leads: {
        include: {
          assignedTo: true,
        },
      },
      documents: {
        include: {
          category: true,
        },
        orderBy: { createdAt: "desc" },
      },
      notes: {
        include: {
          author: true,
        },
        orderBy: { createdAt: "desc" },
      },
      appointments: {
        include: {
          type: true,
          advisor: true,
        },
        orderBy: { startTime: "desc" },
      },
      stageHistory: {
        orderBy: { changedAt: "desc" },
      },
      _count: {
        select: {
          leads: true,
          documents: true,
          notes: true,
          appointments: true,
          stageHistory: true,
        },
      },
    },
  });

  return deal;
}

// ---------------------------------------------------------------------------
// 7. getPipelineStages – all stages ordered by sortOrder
// ---------------------------------------------------------------------------

export async function getPipelineStages() {
  return prisma.pipelineStage.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: {
        select: {
          deals: true,
        },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// 8. getDealsByStage – Kanban board data
// ---------------------------------------------------------------------------

export async function getDealsByStage() {
  const stages = await prisma.pipelineStage.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      deals: {
        include: {
          client: true,
          vehicle: true,
          advisor: true,
        },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return stages;
}

// ---------------------------------------------------------------------------
// 9. getCrmStats – dashboard KPI data
// ---------------------------------------------------------------------------

export async function getCrmStats(): Promise<CrmStats> {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalClients,
    totalLeads,
    newLeadsThisMonth,
    hotLeads,
    activeDeals,
    pipelineValueResult,
  ] = await Promise.all([
    // Total number of clients
    prisma.client.count(),

    // Total number of leads
    prisma.lead.count(),

    // Leads created this month
    prisma.lead.count({
      where: {
        createdAt: { gte: startOfMonth },
      },
    }),

    // Hot leads (not converted/lost)
    prisma.lead.count({
      where: {
        score: LeadScore.HOT,
        status: {
          notIn: [LeadStatus.CONVERTED, LeadStatus.LOST],
        },
      },
    }),

    // Active deals (stages that are not closed)
    prisma.deal.count({
      where: {
        stage: {
          isClosed: false,
        },
      },
    }),

    // Total pipeline value for active deals
    prisma.deal.aggregate({
      where: {
        stage: {
          isClosed: false,
        },
      },
      _sum: {
        value: true,
      },
    }),
  ]);

  return {
    totalClients,
    totalLeads,
    newLeadsThisMonth,
    hotLeads,
    activeDeals,
    totalPipelineValue: Number(pipelineValueResult._sum.value ?? 0),
  };
}

// ---------------------------------------------------------------------------
// 10. getAdvisors – all active users for advisor dropdowns
// ---------------------------------------------------------------------------

export async function getAdvisors() {
  return prisma.user.findMany({
    where: { isActive: true },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      avatarUrl: true,
    },
    orderBy: { lastName: "asc" },
  });
}
