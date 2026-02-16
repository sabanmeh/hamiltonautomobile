"use server"

import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { requirePermission } from "@/lib/auth"
import {
  userCreateSchema,
  userUpdateSchema,
  roleCreateSchema,
  roleUpdateSchema,
  permissionSetSchema,
  objectiveCreateSchema,
  objectiveUpdateSchema,
} from "@/lib/validators/staff"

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
// Users
// ---------------------------------------------------------------------------

export async function createUser(data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "create")
    const parsed = userCreateSchema.parse(data)
    const existingUser = await prisma.user.findUnique({ where: { email: parsed.email } })
    if (existingUser) {
      return { success: false as const, error: "Un utilisateur avec cet email existe deja" }
    }
    const passwordHash = await bcrypt.hash(parsed.password, 12)
    await prisma.user.create({
      data: {
        email: parsed.email,
        passwordHash,
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        phone: parsed.phone ?? null,
        roleId: parsed.roleId,
        isActive: parsed.isActive,
      },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateUser(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "edit")
    const parsed = userUpdateSchema.parse(data)

    const updateData: Record<string, unknown> = {}
    if (parsed.email) updateData.email = parsed.email
    if (parsed.firstName) updateData.firstName = parsed.firstName
    if (parsed.lastName) updateData.lastName = parsed.lastName
    if (parsed.phone !== undefined) updateData.phone = parsed.phone || null
    if (parsed.roleId) updateData.roleId = parsed.roleId
    if (parsed.isActive !== undefined) updateData.isActive = parsed.isActive
    if (parsed.password && parsed.password.length > 0) {
      updateData.passwordHash = await bcrypt.hash(parsed.password, 12)
    }

    await prisma.user.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function toggleUserActive(id: string) {
  try {
    await requirePermission("staff", "edit")
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) return { success: false as const, error: "Utilisateur introuvable" }
    await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

export async function deleteUser(id: string) {
  try {
    await requirePermission("staff", "delete")
    await prisma.user.update({
      where: { id },
      data: { isActive: false },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export async function createRole(data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "manage")
    const parsed = roleCreateSchema.parse(data)
    await prisma.role.create({
      data: { name: parsed.name, slug: generateSlug(parsed.name) },
    })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateRole(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "manage")
    const role = await prisma.role.findUnique({ where: { id } })
    if (!role) return { success: false as const, error: "Role introuvable" }
    if (role.isSystem) return { success: false as const, error: "Impossible de modifier un role systeme" }
    const parsed = roleUpdateSchema.parse(data)
    const updateData: Record<string, unknown> = { ...parsed }
    if (parsed.name) updateData.slug = generateSlug(parsed.name)
    await prisma.role.update({ where: { id }, data: updateData })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteRole(id: string) {
  try {
    await requirePermission("staff", "manage")
    const role = await prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { users: true } } },
    })
    if (!role) return { success: false as const, error: "Role introuvable" }
    if (role.isSystem) return { success: false as const, error: "Impossible de supprimer un role systeme" }
    if (role._count.users > 0) {
      return { success: false as const, error: `Impossible de supprimer: ${role._count.users} utilisateur(s) attache(s)` }
    }
    await prisma.role.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}

export async function setRolePermissions(data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "manage")
    const parsed = permissionSetSchema.parse(data)
    const role = await prisma.role.findUnique({ where: { id: parsed.roleId } })
    if (!role) return { success: false as const, error: "Role introuvable" }
    if (role.slug === "super-admin") {
      return { success: false as const, error: "Impossible de modifier les permissions du Super Admin" }
    }
    await prisma.$transaction([
      prisma.permission.deleteMany({ where: { roleId: parsed.roleId } }),
      ...parsed.permissions.map((p) =>
        prisma.permission.create({
          data: { roleId: parsed.roleId, module: p.module, action: p.action },
        })
      ),
    ])
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

// ---------------------------------------------------------------------------
// Objectives
// ---------------------------------------------------------------------------

export async function createObjective(data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "manage")
    const parsed = objectiveCreateSchema.parse(data)
    await prisma.objective.create({ data: parsed })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function updateObjective(id: string, data: Record<string, unknown>) {
  try {
    await requirePermission("staff", "manage")
    const parsed = objectiveUpdateSchema.parse(data)
    await prisma.objective.update({ where: { id }, data: parsed })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

export async function deleteObjective(id: string) {
  try {
    await requirePermission("staff", "manage")
    await prisma.objective.delete({ where: { id } })
    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur inconnue" }
  }
}
