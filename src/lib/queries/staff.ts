import { prisma } from "@/lib/prisma"

// ---------------------------------------------------------------------------
// Permission Modules (constant)
// ---------------------------------------------------------------------------

export const PERMISSION_MODULES = [
  "vehicles",
  "crm",
  "calendar",
  "documents",
  "staff",
  "reports",
  "finances",
  "emails",
  "settings",
] as const

export const PERMISSION_ACTIONS = [
  "view",
  "create",
  "edit",
  "delete",
  "export",
  "manage",
] as const

export function getPermissionModules() {
  return {
    modules: [...PERMISSION_MODULES],
    actions: [...PERMISSION_ACTIONS],
  }
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export async function getUsers() {
  return prisma.user.findMany({
    orderBy: { lastName: "asc" },
    include: {
      role: true,
      _count: {
        select: {
          assignedLeads: true,
          assignedDeals: true,
          tasks: true,
        },
      },
    },
  })
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      role: {
        include: { permissions: true },
      },
      _count: {
        select: {
          assignedLeads: true,
          assignedDeals: true,
          tasks: true,
        },
      },
      tasks: {
        take: 5,
        orderBy: { createdAt: "desc" },
      },
      objectives: {
        orderBy: { endDate: "desc" },
        take: 5,
      },
    },
  })
}

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export async function getRoles() {
  return prisma.role.findMany({
    orderBy: { name: "asc" },
    include: {
      permissions: true,
      _count: { select: { users: true } },
    },
  })
}

export async function getRoleById(id: string) {
  return prisma.role.findUnique({
    where: { id },
    include: {
      permissions: true,
      users: {
        select: { id: true, firstName: true, lastName: true, email: true, isActive: true },
        orderBy: { lastName: "asc" },
      },
    },
  })
}

// ---------------------------------------------------------------------------
// Objectives
// ---------------------------------------------------------------------------

export async function getObjectives(userId?: string, period?: string) {
  return prisma.objective.findMany({
    where: {
      ...(userId ? { userId } : {}),
      ...(period ? { period } : {}),
    },
    include: {
      user: { select: { id: true, firstName: true, lastName: true } },
    },
    orderBy: { endDate: "desc" },
  })
}
