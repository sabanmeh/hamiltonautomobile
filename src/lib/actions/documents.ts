"use server";

import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  documentCreateSchema,
  documentUpdateSchema,
} from "@/lib/validators/document";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ActionResult = { success: true; data: unknown } | { success: false; error: string };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function logActivity(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  description: string,
  metadata?: Record<string, unknown>
) {
  await prisma.activityLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      description,
      metadata: metadata as Parameters<typeof prisma.activityLog.create>[0]["data"]["metadata"],
    },
  });
}

function getUserId(user: unknown): string {
  return (user as Record<string, unknown>).id as string;
}

// ---------------------------------------------------------------------------
// 1. createDocument
// ---------------------------------------------------------------------------

export async function createDocument(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("documents", "create");

    const parsed = documentCreateSchema.parse(data);

    // Build data, cleaning empty strings to null for optional relation fields
    const docData: Record<string, unknown> = {
      name: parsed.name,
      description: parsed.description || null,
      fileUrl: parsed.fileUrl,
      thumbnailUrl: parsed.thumbnailUrl || null,
      mimeType: parsed.mimeType,
      sizeBytes: parsed.sizeBytes,
      categoryId: parsed.categoryId,
      uploadedById: getUserId(user),
    };

    // Handle optional relations
    if (parsed.clientId && parsed.clientId !== "") {
      docData.clientId = parsed.clientId;
    }
    if (parsed.vehicleId && parsed.vehicleId !== "") {
      docData.vehicleId = parsed.vehicleId;
    }
    if (parsed.dealId && parsed.dealId !== "") {
      docData.dealId = parsed.dealId;
    }

    const document = await prisma.document.create({
      data: docData as Parameters<typeof prisma.document.create>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "create",
      "document",
      document.id,
      `Document cree: ${document.name}`
    );

    revalidatePath("/admin/documents");

    return { success: true, data: document };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation du document";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 2. updateDocument
// ---------------------------------------------------------------------------

export async function updateDocument(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("documents", "edit");

    const parsed = documentUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const document = await prisma.document.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.document.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "document",
      document.id,
      `Document mis a jour: ${document.name}`
    );

    revalidatePath("/admin/documents");
    revalidatePath(`/admin/documents/${id}`);

    return { success: true, data: document };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour du document";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 3. deleteDocument
// ---------------------------------------------------------------------------

export async function deleteDocument(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("documents", "delete");

    const document = await prisma.document.findUniqueOrThrow({
      where: { id },
      select: { name: true },
    });

    await prisma.document.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "document",
      id,
      `Document supprime: ${document.name}`
    );

    revalidatePath("/admin/documents");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression du document";
    return { success: false, error: message };
  }
}
