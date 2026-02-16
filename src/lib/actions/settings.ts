"use server"

import { prisma } from "@/lib/prisma"
import { requirePermission } from "@/lib/auth"
import {
  tagCreateSchema,
  tagUpdateSchema,
  pipelineStageCreateSchema,
  pipelineStageUpdateSchema,
  appointmentTypeCreateSchema,
  appointmentTypeUpdateSchema,
  documentCategoryCreateSchema,
  documentCategoryUpdateSchema,
  vehicleCategoryCreateSchema,
  vehicleCategoryUpdateSchema,
} from "@/lib/validators/settings"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function updateSetting(key: string, value: string) {
  try {
    await requirePermission("settings", "manage")
    await prisma.setting.upsert({
      where: { key },
      create: { key, value, group: key.startsWith("garage") ? "garage" : "general" },
      update: { value },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

export async function updateGarageInfo(data: Record<string, string>) {
  try {
    await requirePermission("settings", "manage")
    const ops = Object.entries(data).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value, group: "garage" },
        update: { value },
      })
    )
    await prisma.$transaction(ops)
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export async function createTag(data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = tagCreateSchema.parse(data)
    await prisma.tag.create({
      data: parsed,
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateTag(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = tagUpdateSchema.parse(data)
    await prisma.tag.update({ where: { id }, data: parsed })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteTag(id: string) {
  try {
    await requirePermission("settings", "manage")
    await prisma.tag.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Pipeline Stages
// ---------------------------------------------------------------------------

export async function createPipelineStage(data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = pipelineStageCreateSchema.parse(data)
    await prisma.pipelineStage.create({
      data: { ...parsed, slug: generateSlug(parsed.name) },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updatePipelineStage(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = pipelineStageUpdateSchema.parse(data)
    const updateData: Record<string, unknown> = { ...parsed }
    if (parsed.name) updateData.slug = generateSlug(parsed.name)
    await prisma.pipelineStage.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deletePipelineStage(id: string) {
  try {
    await requirePermission("settings", "manage")
    const stage = await prisma.pipelineStage.findUnique({
      where: { id },
      include: { _count: { select: { deals: true } } },
    })
    if (!stage) return { success: false as const, error: "Etape introuvable" }
    if (stage._count.deals > 0) {
      return { success: false as const, error: `Impossible de supprimer: ${stage._count.deals} deal(s) attache(s)` }
    }
    await prisma.pipelineStage.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

export async function reorderPipelineStages(orderedIds: string[]) {
  try {
    await requirePermission("settings", "manage")
    const ops = orderedIds.map((id, index) =>
      prisma.pipelineStage.update({ where: { id }, data: { sortOrder: index } })
    )
    await prisma.$transaction(ops)
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Appointment Types
// ---------------------------------------------------------------------------

export async function createAppointmentType(data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = appointmentTypeCreateSchema.parse(data)
    await prisma.appointmentType.create({
      data: { ...parsed, slug: generateSlug(parsed.name) },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateAppointmentType(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = appointmentTypeUpdateSchema.parse(data)
    const updateData: Record<string, unknown> = { ...parsed }
    if (parsed.name) updateData.slug = generateSlug(parsed.name)
    await prisma.appointmentType.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteAppointmentType(id: string) {
  try {
    await requirePermission("settings", "manage")
    await prisma.appointmentType.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Document Categories
// ---------------------------------------------------------------------------

export async function createDocumentCategory(data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = documentCategoryCreateSchema.parse(data)
    await prisma.documentCategory.create({
      data: { ...parsed, slug: generateSlug(parsed.name) },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateDocumentCategory(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = documentCategoryUpdateSchema.parse(data)
    const updateData: Record<string, unknown> = { ...parsed }
    if (parsed.name) updateData.slug = generateSlug(parsed.name)
    await prisma.documentCategory.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteDocumentCategory(id: string) {
  try {
    await requirePermission("settings", "manage")
    const cat = await prisma.documentCategory.findUnique({
      where: { id },
      include: { _count: { select: { documents: true } } },
    })
    if (!cat) return { success: false as const, error: "Categorie introuvable" }
    if (cat._count.documents > 0) {
      return { success: false as const, error: `Impossible de supprimer: ${cat._count.documents} document(s) attache(s)` }
    }
    await prisma.documentCategory.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Vehicle Categories
// ---------------------------------------------------------------------------

export async function createVehicleCategory(data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = vehicleCategoryCreateSchema.parse(data)
    await prisma.vehicleCategory.create({
      data: { ...parsed, slug: generateSlug(parsed.name) },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateVehicleCategory(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("settings", "manage")
    const parsed = vehicleCategoryUpdateSchema.parse(data)
    const updateData: Record<string, unknown> = { ...parsed }
    if (parsed.name) updateData.slug = generateSlug(parsed.name)
    await prisma.vehicleCategory.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteVehicleCategory(id: string) {
  try {
    await requirePermission("settings", "manage")
    const cat = await prisma.vehicleCategory.findUnique({
      where: { id },
      include: { _count: { select: { vehicles: true } } },
    })
    if (!cat) return { success: false as const, error: "Categorie introuvable" }
    if (cat._count.vehicles > 0) {
      return { success: false as const, error: `Impossible de supprimer: ${cat._count.vehicles} vehicule(s) attache(s)` }
    }
    await prisma.vehicleCategory.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}
