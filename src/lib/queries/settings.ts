import { prisma } from "@/lib/prisma"

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function getSettings(group?: string) {
  return prisma.setting.findMany({
    where: group ? { group } : undefined,
    orderBy: { key: "asc" },
  })
}

export async function getSettingByKey(key: string) {
  return prisma.setting.findUnique({ where: { key } })
}

export async function getGarageInfo(): Promise<Record<string, string>> {
  const settings = await prisma.setting.findMany({
    where: { group: "garage" },
  })
  const map: Record<string, string> = {}
  for (const s of settings) {
    map[s.key] = s.value
  }
  return map
}

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export async function getTags() {
  return prisma.tag.findMany({
    orderBy: { name: "asc" },
  })
}

// ---------------------------------------------------------------------------
// Pipeline Stages
// ---------------------------------------------------------------------------

export async function getPipelineStages() {
  return prisma.pipelineStage.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { deals: true } },
    },
  })
}

// ---------------------------------------------------------------------------
// Appointment Types
// ---------------------------------------------------------------------------

export async function getAppointmentTypes() {
  return prisma.appointmentType.findMany({
    orderBy: { name: "asc" },
  })
}

// ---------------------------------------------------------------------------
// Document Categories
// ---------------------------------------------------------------------------

export async function getDocumentCategoriesForSettings() {
  return prisma.documentCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { documents: true } },
    },
  })
}

// ---------------------------------------------------------------------------
// Vehicle Categories
// ---------------------------------------------------------------------------

export async function getVehicleCategoriesForSettings() {
  return prisma.vehicleCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { vehicles: true } },
    },
  })
}
