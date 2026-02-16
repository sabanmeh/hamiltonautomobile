"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";
import { generateSlug } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { VehicleStatus } from "@/generated/prisma/enums";
import {
  vehicleCreateSchema,
  vehicleUpdateSchema,
  vehicleStatusChangeSchema,
  vehicleFinancialSchema,
} from "@/lib/validators/vehicle";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ActionSuccess<T = unknown> = { success: true; data: T };
type ActionError = { success: false; error: string };
type ActionResult<T = unknown> = ActionSuccess<T> | ActionError;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function logActivity(
  userId: string,
  action: string,
  entityId: string,
  description: string,
  metadata?: Record<string, unknown>
) {
  await prisma.activityLog.create({
    data: {
      userId,
      action,
      entityType: "vehicle",
      entityId,
      description,
      metadata: metadata as Parameters<typeof prisma.activityLog.create>[0]["data"]["metadata"],
    },
  });
}

/**
 * Ensure slug uniqueness by appending a random suffix if it already exists.
 */
async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const existing = await prisma.vehicle.findUnique({
    where: { slug: baseSlug },
    select: { id: true },
  });

  if (!existing) return baseSlug;

  const suffix = Math.random().toString(36).substring(2, 8);
  return `${baseSlug}-${suffix}`;
}

// ---------------------------------------------------------------------------
// 1. createVehicle
// ---------------------------------------------------------------------------

export async function createVehicle(
  formData: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "create");

    // Normalise FormData to a plain object
    const raw =
      formData instanceof FormData
        ? Object.fromEntries(formData.entries())
        : formData;

    const parsed = vehicleCreateSchema.parse(raw);

    // Generate unique slug
    const baseSlug = generateSlug(parsed.brand, parsed.model, parsed.year);
    const slug = await ensureUniqueSlug(baseSlug);

    const vehicle = await prisma.vehicle.create({
      data: {
        ...parsed,
        slug,
        status: VehicleStatus.TRANSIT,
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: VehicleStatus.TRANSIT,
            note: "Vehicule cree",
          },
        },
      },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "create",
      vehicle.id,
      `Vehicule cree: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: vehicle };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 2. updateVehicle
// ---------------------------------------------------------------------------

export async function updateVehicle(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const parsed = vehicleUpdateSchema.parse(data);

    // Check if slug needs regeneration
    let slugUpdate: { slug?: string } = {};
    if (parsed.brand || parsed.model || parsed.year) {
      const current = await prisma.vehicle.findUniqueOrThrow({
        where: { id },
        select: { brand: true, model: true, year: true },
      });

      const brand = (parsed.brand as string) ?? current.brand;
      const model = (parsed.model as string) ?? current.model;
      const year = (parsed.year as number) ?? current.year;

      const baseSlug = generateSlug(brand, model, year);
      // Only regenerate if the slug-relevant fields actually changed
      const oldBaseSlug = generateSlug(
        current.brand,
        current.model,
        current.year
      );
      if (baseSlug !== oldBaseSlug) {
        slugUpdate.slug = await ensureUniqueSlug(baseSlug);
      }
    }

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: {
        ...parsed,
        ...slugUpdate,
      },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "update",
      vehicle.id,
      `Vehicule mis a jour: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: vehicle };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la mise a jour";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 3. deleteVehicle
// ---------------------------------------------------------------------------

export async function deleteVehicle(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "delete");

    const vehicle = await prisma.vehicle.findUniqueOrThrow({
      where: { id },
      select: { brand: true, model: true, year: true },
    });

    await prisma.vehicle.delete({ where: { id } });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "delete",
      id,
      `Vehicule supprime: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la suppression";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 4. changeVehicleStatus
// ---------------------------------------------------------------------------

export async function changeVehicleStatus(
  id: string,
  data: { toStatus: VehicleStatus; note?: string }
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const parsed = vehicleStatusChangeSchema.parse(data);

    const current = await prisma.vehicle.findUniqueOrThrow({
      where: { id },
      select: { status: true, brand: true, model: true, year: true },
    });

    const [vehicle] = await Promise.all([
      prisma.vehicle.update({
        where: { id },
        data: { status: parsed.toStatus },
      }),
      prisma.vehicleStatusHistory.create({
        data: {
          vehicleId: id,
          fromStatus: current.status,
          toStatus: parsed.toStatus,
          note: parsed.note ?? null,
        },
      }),
    ]);

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "status_change",
      id,
      `Statut modifie: ${current.status} → ${parsed.toStatus} pour ${current.brand} ${current.model} ${current.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: vehicle };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du changement de statut";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 5. addVehicleFinancial
// ---------------------------------------------------------------------------

export async function addVehicleFinancial(
  vehicleId: string,
  data: unknown
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const parsed = vehicleFinancialSchema.parse(data);

    const financial = await prisma.vehicleFinancial.create({
      data: {
        vehicleId,
        ...parsed,
      },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "financial_add",
      vehicleId,
      `Entree financiere ajoutee: ${parsed.description} (${parsed.amount})`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: financial };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de l'ajout financier";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 6. deleteVehicleFinancial
// ---------------------------------------------------------------------------

export async function deleteVehicleFinancial(
  id: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const financial = await prisma.vehicleFinancial.findUniqueOrThrow({
      where: { id },
      select: { vehicleId: true, description: true },
    });

    await prisma.vehicleFinancial.delete({ where: { id } });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "financial_delete",
      financial.vehicleId,
      `Entree financiere supprimee: ${financial.description}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la suppression financiere";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 7. toggleVehiclePublished
// ---------------------------------------------------------------------------

export async function toggleVehiclePublished(
  id: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const current = await prisma.vehicle.findUniqueOrThrow({
      where: { id },
      select: { isPublished: true, brand: true, model: true, year: true },
    });

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: { isPublished: !current.isPublished },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "toggle_published",
      id,
      `Vehicule ${vehicle.isPublished ? "publie" : "depublie"}: ${current.brand} ${current.model} ${current.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: vehicle };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du changement de publication";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 8. toggleVehicleFeatured
// ---------------------------------------------------------------------------

export async function toggleVehicleFeatured(
  id: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const current = await prisma.vehicle.findUniqueOrThrow({
      where: { id },
      select: { isFeatured: true, brand: true, model: true, year: true },
    });

    const vehicle = await prisma.vehicle.update({
      where: { id },
      data: { isFeatured: !current.isFeatured },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "toggle_featured",
      id,
      `Vehicule ${vehicle.isFeatured ? "mis en avant" : "retire de la mise en avant"}: ${current.brand} ${current.model} ${current.year}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: vehicle };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du changement de mise en avant";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 9. duplicateVehicle
// ---------------------------------------------------------------------------

export async function duplicateVehicle(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "create");

    const source = await prisma.vehicle.findUniqueOrThrow({
      where: { id },
      include: { photos: true },
    });

    // Generate a unique slug with "-copy" suffix
    const baseSlug = generateSlug(source.brand, source.model, source.year);
    const slug = await ensureUniqueSlug(`${baseSlug}-copy`);

    // Destructure out fields we do not want to copy
    const {
      id: _id,
      slug: _slug,
      vin: _vin,
      registrationNumber: _reg,
      createdAt: _createdAt,
      updatedAt: _updatedAt,
      photos: sourcePhotos,
      ...vehicleFields
    } = source;

    const duplicate = await prisma.vehicle.create({
      data: {
        ...vehicleFields,
        slug,
        status: VehicleStatus.TRANSIT,
        isPublished: false,
        vin: null,
        registrationNumber: null,
        // Copy photo references
        photos: {
          create: sourcePhotos.map((p) => ({
            url: p.url,
            thumbnailUrl: p.thumbnailUrl,
            alt: p.alt,
            sortOrder: p.sortOrder,
            isMain: p.isMain,
            width: p.width,
            height: p.height,
            sizeBytes: p.sizeBytes,
          })),
        },
        // Create initial status history entry
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: VehicleStatus.TRANSIT,
            note: "Vehicule duplique",
          },
        },
      },
    });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "duplicate",
      duplicate.id,
      `Vehicule duplique depuis ${source.brand} ${source.model} ${source.year} (${source.id})`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: duplicate };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la duplication";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 10. reorderVehiclePhotos
// ---------------------------------------------------------------------------

export async function reorderVehiclePhotos(
  vehicleId: string,
  photoIds: string[]
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    // Update sort order for each photo based on its index in the array
    await Promise.all(
      photoIds.map((photoId, index) =>
        prisma.vehiclePhoto.update({
          where: { id: photoId },
          data: { sortOrder: index },
        })
      )
    );

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "reorder_photos",
      vehicleId,
      `Photos reordonnees (${photoIds.length} photos)`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: { vehicleId, photoIds } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du reordonnancement des photos";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 11. setMainPhoto
// ---------------------------------------------------------------------------

export async function setMainPhoto(
  vehicleId: string,
  photoId: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    // Unset all photos as main, then set the target
    await prisma.$transaction([
      prisma.vehiclePhoto.updateMany({
        where: { vehicleId },
        data: { isMain: false },
      }),
      prisma.vehiclePhoto.update({
        where: { id: photoId },
        data: { isMain: true },
      }),
    ]);

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "set_main_photo",
      vehicleId,
      `Photo principale definie: ${photoId}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: { vehicleId, photoId } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la definition de la photo principale";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 12. deleteVehiclePhoto
// ---------------------------------------------------------------------------

export async function deleteVehiclePhoto(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("vehicles", "edit");

    const photo = await prisma.vehiclePhoto.findUniqueOrThrow({
      where: { id },
      select: { vehicleId: true, url: true },
    });

    await prisma.vehiclePhoto.delete({ where: { id } });

    await logActivity(
      (user as Record<string, unknown>).id as string,
      "delete_photo",
      photo.vehicleId,
      `Photo supprimee: ${photo.url}`
    );

    revalidatePath("/admin/vehicules");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la suppression de la photo";
    return { success: false, error: message };
  }
}
