import { z } from "zod"

// ============================================================
// User
// ============================================================

export const userCreateSchema = z.object({
  email: z.string().email({ error: "Email invalide" }),
  password: z.string().min(8, { error: "Le mot de passe doit contenir au moins 8 caracteres" }),
  firstName: z.string().min(1, { error: "Le prenom est obligatoire" }),
  lastName: z.string().min(1, { error: "Le nom est obligatoire" }),
  phone: z.string().optional(),
  roleId: z.string().min(1, { error: "Le role est obligatoire" }),
  isActive: z.boolean().default(true),
})

export const userUpdateSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(8).optional().or(z.literal("")),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  roleId: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
})

// ============================================================
// Role
// ============================================================

export const roleCreateSchema = z.object({
  name: z.string().min(1, { error: "Le nom est obligatoire" }),
})

export const roleUpdateSchema = z.object({
  name: z.string().min(1).optional(),
})

export const permissionSetSchema = z.object({
  roleId: z.string().min(1),
  permissions: z.array(
    z.object({
      module: z.string(),
      action: z.string(),
    })
  ),
})

// ============================================================
// Objective
// ============================================================

export const objectiveCreateSchema = z.object({
  userId: z.string().min(1, { error: "L'employe est obligatoire" }),
  title: z.string().min(1, { error: "Le titre est obligatoire" }),
  targetValue: z.coerce.number().positive({ error: "La valeur cible doit etre positive" }),
  unit: z.string().default("CHF"),
  period: z.string().min(1, { error: "La periode est obligatoire" }),
  startDate: z.coerce.date({ error: "Date de debut invalide" }),
  endDate: z.coerce.date({ error: "Date de fin invalide" }),
})

export const objectiveUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  targetValue: z.coerce.number().positive().optional(),
  currentValue: z.coerce.number().nonnegative().optional(),
  unit: z.string().optional(),
  period: z.string().optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
})
