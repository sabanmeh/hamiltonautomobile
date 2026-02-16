"use server";

import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { LeadStatus } from "@/generated/prisma/enums";
import {
  clientCreateSchema,
  clientUpdateSchema,
  leadCreateSchema,
  leadUpdateSchema,
  dealCreateSchema,
  dealUpdateSchema,
  dealStageChangeSchema,
  internalNoteSchema,
} from "@/lib/validators/crm";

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
// 1. createClient
// ---------------------------------------------------------------------------

export async function createClient(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "create");

    const parsed = clientCreateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const client = await prisma.client.create({
      data: cleanData as Parameters<typeof prisma.client.create>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "create",
      "client",
      client.id,
      `Client cree: ${client.firstName ?? ""} ${client.lastName ?? ""} ${client.companyName ?? ""}`.trim()
    );

    revalidatePath("/admin/crm/clients");

    return { success: true, data: client };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation du client";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 2. updateClient
// ---------------------------------------------------------------------------

export async function updateClient(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const parsed = clientUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const client = await prisma.client.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.client.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "client",
      client.id,
      `Client mis a jour: ${client.firstName ?? ""} ${client.lastName ?? ""} ${client.companyName ?? ""}`.trim()
    );

    revalidatePath("/admin/crm/clients");
    revalidatePath(`/admin/crm/clients/${id}`);

    return { success: true, data: client };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour du client";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 3. deleteClient
// ---------------------------------------------------------------------------

export async function deleteClient(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "delete");

    // Check no active deals exist for this client
    const activeDeals = await prisma.deal.count({
      where: {
        clientId: id,
        stage: {
          isClosed: false,
        },
      },
    });

    if (activeDeals > 0) {
      return {
        success: false,
        error: `Impossible de supprimer ce client : ${activeDeals} affaire(s) active(s) en cours`,
      };
    }

    const client = await prisma.client.findUniqueOrThrow({
      where: { id },
      select: { firstName: true, lastName: true, companyName: true },
    });

    await prisma.client.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "client",
      id,
      `Client supprime: ${client.firstName ?? ""} ${client.lastName ?? ""} ${client.companyName ?? ""}`.trim()
    );

    revalidatePath("/admin/crm/clients");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression du client";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 4. createLead
// ---------------------------------------------------------------------------

export async function createLead(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "create");

    const parsed = leadCreateSchema.parse(data);

    // Clean empty strings to null/undefined for optional reference fields
    const leadData: Record<string, unknown> = {
      source: parsed.source,
      sourceDetail: parsed.sourceDetail || null,
      firstName: parsed.firstName,
      lastName: parsed.lastName,
      email: parsed.email,
      phone: parsed.phone || null,
      message: parsed.message || null,
      score: parsed.score,
      status: parsed.status,
    };

    // Handle optional relations
    if (parsed.clientId && parsed.clientId !== "") {
      leadData.clientId = parsed.clientId;
    }
    if (parsed.vehicleId && parsed.vehicleId !== "") {
      leadData.vehicleId = parsed.vehicleId;
    }
    if (parsed.assignedToId && parsed.assignedToId !== "") {
      leadData.assignedToId = parsed.assignedToId;
    }
    if (parsed.dealId && parsed.dealId !== "") {
      leadData.dealId = parsed.dealId;
    }

    // If no clientId is provided, auto-create a client from lead data
    if (!leadData.clientId) {
      const client = await prisma.client.create({
        data: {
          type: "INDIVIDUAL",
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          email: parsed.email,
          phone: parsed.phone || null,
        },
      });
      leadData.clientId = client.id;

      await logActivity(
        getUserId(user),
        "create",
        "client",
        client.id,
        `Client cree automatiquement depuis un lead: ${parsed.firstName} ${parsed.lastName}`
      );
    }

    const lead = await prisma.lead.create({
      data: leadData as Parameters<typeof prisma.lead.create>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "create",
      "lead",
      lead.id,
      `Lead cree: ${parsed.firstName} ${parsed.lastName} (${parsed.source})`
    );

    revalidatePath("/admin/crm/leads");

    return { success: true, data: lead };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation du lead";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 5. updateLead
// ---------------------------------------------------------------------------

export async function updateLead(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const parsed = leadUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const lead = await prisma.lead.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.lead.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "lead",
      lead.id,
      `Lead mis a jour: ${lead.firstName} ${lead.lastName}`
    );

    revalidatePath("/admin/crm/leads");
    revalidatePath(`/admin/crm/leads/${id}`);

    return { success: true, data: lead };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour du lead";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 6. deleteLead
// ---------------------------------------------------------------------------

export async function deleteLead(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "delete");

    const lead = await prisma.lead.findUniqueOrThrow({
      where: { id },
      select: { firstName: true, lastName: true },
    });

    await prisma.lead.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "lead",
      id,
      `Lead supprime: ${lead.firstName} ${lead.lastName}`
    );

    revalidatePath("/admin/crm/leads");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression du lead";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 7. convertLeadToClient
// ---------------------------------------------------------------------------

export async function convertLeadToClient(
  leadId: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const lead = await prisma.lead.findUniqueOrThrow({
      where: { id: leadId },
      include: { client: true },
    });

    let clientId = lead.clientId;

    // If lead doesn't already have a linked client, create one
    if (!clientId) {
      const client = await prisma.client.create({
        data: {
          type: "INDIVIDUAL",
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
        },
      });
      clientId = client.id;

      await logActivity(
        getUserId(user),
        "create",
        "client",
        client.id,
        `Client cree depuis la conversion du lead: ${lead.firstName} ${lead.lastName}`
      );
    }

    // Update lead: link to client, set status to CONVERTED
    const updatedLead = await prisma.lead.update({
      where: { id: leadId },
      data: {
        clientId,
        status: LeadStatus.CONVERTED,
        convertedAt: new Date(),
      },
    });

    await logActivity(
      getUserId(user),
      "convert",
      "lead",
      leadId,
      `Lead converti en client: ${lead.firstName} ${lead.lastName} -> client ${clientId}`
    );

    revalidatePath("/admin/crm/leads");
    revalidatePath("/admin/crm/clients");

    return { success: true, data: { lead: updatedLead, clientId } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de la conversion du lead";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 8. assignLead
// ---------------------------------------------------------------------------

export async function assignLead(
  leadId: string,
  advisorId: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const lead = await prisma.lead.update({
      where: { id: leadId },
      data: { assignedToId: advisorId },
      include: { assignedTo: true },
    });

    await logActivity(
      getUserId(user),
      "assign",
      "lead",
      leadId,
      `Lead assigne a ${lead.assignedTo?.firstName ?? ""} ${lead.assignedTo?.lastName ?? ""}: ${lead.firstName} ${lead.lastName}`
    );

    revalidatePath("/admin/crm/leads");
    revalidatePath(`/admin/crm/leads/${leadId}`);

    return { success: true, data: lead };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors de l'assignation du lead";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 9. createDeal
// ---------------------------------------------------------------------------

export async function createDeal(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "create");

    const parsed = dealCreateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const dealData: Record<string, unknown> = {
      title: parsed.title,
      stageId: parsed.stageId,
      clientId: parsed.clientId,
      advisorId: parsed.advisorId,
      value: parsed.value ?? null,
      offeredPrice: parsed.offeredPrice ?? null,
      finalPrice: parsed.finalPrice ?? null,
      financingType: parsed.financingType || null,
      financingDetails: parsed.financingDetails || null,
      probability: parsed.probability,
      expectedCloseDate: parsed.expectedCloseDate ?? null,
      lostReason: parsed.lostReason || null,
    };

    if (parsed.vehicleId && parsed.vehicleId !== "") {
      dealData.vehicleId = parsed.vehicleId;
    }

    const deal = await prisma.deal.create({
      data: {
        ...(dealData as Parameters<typeof prisma.deal.create>[0]["data"]),
        // Create initial stage history entry
        stageHistory: {
          create: {
            fromStageId: null,
            toStageId: parsed.stageId,
            note: "Affaire creee",
          },
        },
      },
    });

    await logActivity(
      getUserId(user),
      "create",
      "deal",
      deal.id,
      `Affaire creee: ${parsed.title}`
    );

    revalidatePath("/admin/crm/pipeline");
    revalidatePath("/admin/crm/deals");

    return { success: true, data: deal };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation de l'affaire";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 10. updateDeal
// ---------------------------------------------------------------------------

export async function updateDeal(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const parsed = dealUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const deal = await prisma.deal.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.deal.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "deal",
      deal.id,
      `Affaire mise a jour: ${deal.title}`
    );

    revalidatePath("/admin/crm/pipeline");
    revalidatePath("/admin/crm/deals");
    revalidatePath(`/admin/crm/deals/${id}`);

    return { success: true, data: deal };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour de l'affaire";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 11. deleteDeal
// ---------------------------------------------------------------------------

export async function deleteDeal(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "delete");

    const deal = await prisma.deal.findUniqueOrThrow({
      where: { id },
      select: { title: true },
    });

    await prisma.deal.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "deal",
      id,
      `Affaire supprimee: ${deal.title}`
    );

    revalidatePath("/admin/crm/pipeline");
    revalidatePath("/admin/crm/deals");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression de l'affaire";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 12. moveDealToStage
// ---------------------------------------------------------------------------

export async function moveDealToStage(
  dealId: string,
  toStageId: string,
  note?: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    const parsed = dealStageChangeSchema.parse({ toStageId, note });

    const currentDeal = await prisma.deal.findUniqueOrThrow({
      where: { id: dealId },
      select: { stageId: true, title: true },
    });

    const [deal] = await Promise.all([
      prisma.deal.update({
        where: { id: dealId },
        data: { stageId: parsed.toStageId },
      }),
      prisma.dealStageHistory.create({
        data: {
          dealId,
          fromStageId: currentDeal.stageId,
          toStageId: parsed.toStageId,
          note: parsed.note ?? null,
        },
      }),
    ]);

    await logActivity(
      getUserId(user),
      "stage_change",
      "deal",
      dealId,
      `Affaire deplacee vers une nouvelle etape: ${currentDeal.title}`,
      {
        fromStageId: currentDeal.stageId,
        toStageId: parsed.toStageId,
        note: parsed.note,
      }
    );

    revalidatePath("/admin/crm/pipeline");
    revalidatePath("/admin/crm/deals");
    revalidatePath(`/admin/crm/deals/${dealId}`);

    return { success: true, data: deal };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du deplacement de l'affaire";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 13. reorderDealsInStage
// ---------------------------------------------------------------------------

export async function reorderDealsInStage(
  stageId: string,
  dealIds: string[]
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "edit");

    // Update sort order for each deal based on its index in the array
    await Promise.all(
      dealIds.map((dealId, index) =>
        prisma.deal.update({
          where: { id: dealId },
          data: { sortOrder: index },
        })
      )
    );

    await logActivity(
      getUserId(user),
      "reorder",
      "deal",
      stageId,
      `Affaires reordonnees dans l'etape (${dealIds.length} affaires)`
    );

    revalidatePath("/admin/crm/pipeline");

    return { success: true, data: { stageId, dealIds } };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Erreur lors du reordonnancement des affaires";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 14. createNote
// ---------------------------------------------------------------------------

export async function createNote(
  data: {
    content: string;
    isPinned?: boolean;
    clientId?: string;
    leadId?: string;
    dealId?: string;
  }
): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "create");

    const parsed = internalNoteSchema.parse({
      content: data.content,
      isPinned: data.isPinned,
    });

    const noteData: Record<string, unknown> = {
      content: parsed.content,
      isPinned: parsed.isPinned ?? false,
      authorId: getUserId(user),
    };

    // Link to the appropriate entity
    if (data.clientId) {
      noteData.clientId = data.clientId;
    }
    if (data.leadId) {
      noteData.leadId = data.leadId;
    }
    if (data.dealId) {
      noteData.dealId = data.dealId;
    }

    const note = await prisma.internalNote.create({
      data: noteData as Parameters<typeof prisma.internalNote.create>[0]["data"],
    });

    // Determine entity type and id for activity log
    const entityType = data.clientId ? "client" : data.leadId ? "lead" : "deal";
    const entityId = (data.clientId ?? data.leadId ?? data.dealId) as string;

    await logActivity(
      getUserId(user),
      "create_note",
      entityType,
      entityId,
      `Note ajoutee${parsed.isPinned ? " (epinglee)" : ""}`
    );

    // Revalidate relevant paths
    if (data.clientId) {
      revalidatePath(`/admin/crm/clients/${data.clientId}`);
    }
    if (data.leadId) {
      revalidatePath(`/admin/crm/leads/${data.leadId}`);
    }
    if (data.dealId) {
      revalidatePath(`/admin/crm/deals/${data.dealId}`);
    }

    return { success: true, data: note };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation de la note";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 15. deleteNote
// ---------------------------------------------------------------------------

export async function deleteNote(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("crm", "delete");

    const note = await prisma.internalNote.findUniqueOrThrow({
      where: { id },
      select: { clientId: true, leadId: true, dealId: true },
    });

    await prisma.internalNote.delete({ where: { id } });

    // Determine entity type and id for activity log
    const entityType = note.clientId ? "client" : note.leadId ? "lead" : "deal";
    const entityId = (note.clientId ?? note.leadId ?? note.dealId) as string;

    await logActivity(
      getUserId(user),
      "delete_note",
      entityType,
      entityId,
      "Note supprimee"
    );

    // Revalidate relevant paths
    if (note.clientId) {
      revalidatePath(`/admin/crm/clients/${note.clientId}`);
    }
    if (note.leadId) {
      revalidatePath(`/admin/crm/leads/${note.leadId}`);
    }
    if (note.dealId) {
      revalidatePath(`/admin/crm/deals/${note.dealId}`);
    }

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression de la note";
    return { success: false, error: message };
  }
}
