import { z } from "zod"

// ============================================================
// Setting
// ============================================================

export const settingUpdateSchema = z.object({
  key: z.string().min(1, { error: "La cle est obligatoire" }),
  value: z.string(),
})

// ============================================================
// Tag
// ============================================================

export const tagCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
  color: z.string().default("#6B7280"),
})

export const tagUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  color: z.string().optional(),
})

// ============================================================
// Pipeline Stage
// ============================================================

export const pipelineStageCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
  color: z.string().default("#6B7280"),
  sortOrder: z.coerce.number().int().nonnegative().default(0),
  isDefault: z.boolean().default(false),
  isClosed: z.boolean().default(false),
  isWon: z.boolean().default(false),
})

export const pipelineStageUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  color: z.string().optional(),
  sortOrder: z.coerce.number().int().nonnegative().optional(),
  isDefault: z.boolean().optional(),
  isClosed: z.boolean().optional(),
  isWon: z.boolean().optional(),
})

// ============================================================
// Appointment Type
// ============================================================

export const appointmentTypeCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
  color: z.string().default("#2563EB"),
  duration: z.coerce.number().int().min(15, { error: "Duree minimum 15 minutes" }).default(60),
  isActive: z.boolean().default(true),
})

export const appointmentTypeUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  color: z.string().optional(),
  duration: z.coerce.number().int().min(15).optional(),
  isActive: z.boolean().optional(),
})

// ============================================================
// Document Category
// ============================================================

export const documentCategoryCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
  sortOrder: z.coerce.number().int().nonnegative().default(0),
})

export const documentCategoryUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  sortOrder: z.coerce.number().int().nonnegative().optional(),
})

// ============================================================
// Vehicle Category
// ============================================================

export const vehicleCategoryCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
  sortOrder: z.coerce.number().int().nonnegative().default(0),
})

export const vehicleCategoryUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  sortOrder: z.coerce.number().int().nonnegative().optional(),
})
