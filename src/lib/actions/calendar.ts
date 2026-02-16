"use server";

import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { TaskStatus } from "@/generated/prisma/enums";
import {
  appointmentCreateSchema,
  appointmentUpdateSchema,
  AppointmentStatusEnum,
  taskCreateSchema,
  taskUpdateSchema,
  objectiveCreateSchema,
  objectiveUpdateSchema,
} from "@/lib/validators/calendar";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ActionResult = { success: true; data?: unknown } | { success: false; error: string };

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

// ============================================================
// APPOINTMENTS
// ============================================================

// ---------------------------------------------------------------------------
// 1. createAppointment
// ---------------------------------------------------------------------------

export async function createAppointment(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("calendar", "create");

    const parsed = appointmentCreateSchema.parse(data);

    // Clean empty strings to null for optional reference fields
    const appointmentData: Record<string, unknown> = {
      title: parsed.title,
      typeId: parsed.typeId,
      startTime: parsed.startTime,
      endTime: parsed.endTime,
      advisorId: parsed.advisorId,
      createdById: getUserId(user),
      isAllDay: parsed.isAllDay,
      isRecurring: parsed.isRecurring,
      recurrenceRule: parsed.recurrenceRule || null,
      recurrenceEndDate: parsed.recurrenceEndDate ?? null,
      location: parsed.location || null,
      status: parsed.status ?? "SCHEDULED",
      notes: parsed.notes || null,
      isTimeBlock: parsed.isTimeBlock,
      timeBlockLabel: parsed.timeBlockLabel || null,
    };

    // Handle optional relations
    if (parsed.clientId && parsed.clientId !== "") {
      appointmentData.clientId = parsed.clientId;
    }
    if (parsed.vehicleId && parsed.vehicleId !== "") {
      appointmentData.vehicleId = parsed.vehicleId;
    }
    if (parsed.dealId && parsed.dealId !== "") {
      appointmentData.dealId = parsed.dealId;
    }

    const appointment = await prisma.appointment.create({
      data: appointmentData as Parameters<typeof prisma.appointment.create>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "create",
      "Appointment",
      appointment.id,
      `Rendez-vous cree: ${parsed.title}`
    );

    revalidatePath("/admin/calendar");

    return { success: true, data: appointment };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation du rendez-vous";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 2. updateAppointment
// ---------------------------------------------------------------------------

export async function updateAppointment(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("calendar", "edit");

    const parsed = appointmentUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const appointment = await prisma.appointment.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.appointment.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "Appointment",
      appointment.id,
      `Rendez-vous mis a jour: ${appointment.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath(`/admin/calendar/${id}`);

    return { success: true, data: appointment };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour du rendez-vous";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 3. deleteAppointment
// ---------------------------------------------------------------------------

export async function deleteAppointment(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("calendar", "delete");

    const appointment = await prisma.appointment.findUniqueOrThrow({
      where: { id },
      select: { title: true },
    });

    await prisma.appointment.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "Appointment",
      id,
      `Rendez-vous supprime: ${appointment.title}`
    );

    revalidatePath("/admin/calendar");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression du rendez-vous";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 4. updateAppointmentStatus
// ---------------------------------------------------------------------------

export async function updateAppointmentStatus(
  id: string,
  status: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("calendar", "edit");

    // Validate the status value
    const validatedStatus = AppointmentStatusEnum.parse(status);

    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: validatedStatus },
    });

    await logActivity(
      getUserId(user),
      "status_change",
      "Appointment",
      id,
      `Statut du rendez-vous modifie: ${appointment.title} -> ${validatedStatus}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath(`/admin/calendar/${id}`);

    return { success: true, data: appointment };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour du statut";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 5. rescheduleAppointment (drag & drop)
// ---------------------------------------------------------------------------

export async function rescheduleAppointment(
  id: string,
  startTime: string,
  endTime: string
): Promise<ActionResult> {
  try {
    const user = await requirePermission("calendar", "edit");

    const parsedStartTime = new Date(startTime);
    const parsedEndTime = new Date(endTime);

    if (isNaN(parsedStartTime.getTime()) || isNaN(parsedEndTime.getTime())) {
      return { success: false, error: "Les dates fournies ne sont pas valides" };
    }

    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        startTime: parsedStartTime,
        endTime: parsedEndTime,
      },
    });

    await logActivity(
      getUserId(user),
      "reschedule",
      "Appointment",
      id,
      `Rendez-vous replanifie: ${appointment.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath(`/admin/calendar/${id}`);

    return { success: true, data: appointment };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la replanification du rendez-vous";
    return { success: false, error: message };
  }
}

// ============================================================
// TASKS
// ============================================================

// ---------------------------------------------------------------------------
// 6. createTask
// ---------------------------------------------------------------------------

export async function createTask(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "create");

    const parsed = taskCreateSchema.parse(data);

    const taskData: Record<string, unknown> = {
      title: parsed.title,
      description: parsed.description || null,
      priority: parsed.priority,
      assigneeId: parsed.assigneeId,
      createdById: getUserId(user),
      dueDate: parsed.dueDate ?? null,
      relatedEntityType: parsed.relatedEntityType || null,
      relatedEntityId: parsed.relatedEntityId || null,
    };

    const task = await prisma.task.create({
      data: taskData as Parameters<typeof prisma.task.create>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "create",
      "Task",
      task.id,
      `Tache creee: ${parsed.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath("/admin/tasks");

    return { success: true, data: task };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation de la tache";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 7. updateTask
// ---------------------------------------------------------------------------

export async function updateTask(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "edit");

    const parsed = taskUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    ) as Record<string, unknown>;

    // If status becomes DONE, set completedAt
    if (parsed.status === "DONE") {
      cleanData.completedAt = new Date();
    }
    // If status changes away from DONE, clear completedAt
    if (parsed.status && parsed.status !== "DONE") {
      cleanData.completedAt = null;
    }

    const task = await prisma.task.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.task.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "Task",
      task.id,
      `Tache mise a jour: ${task.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath("/admin/tasks");
    revalidatePath(`/admin/tasks/${id}`);

    return { success: true, data: task };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour de la tache";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 8. deleteTask
// ---------------------------------------------------------------------------

export async function deleteTask(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "delete");

    const task = await prisma.task.findUniqueOrThrow({
      where: { id },
      select: { title: true },
    });

    await prisma.task.delete({ where: { id } });

    await logActivity(
      getUserId(user),
      "delete",
      "Task",
      id,
      `Tache supprimee: ${task.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath("/admin/tasks");

    return { success: true, data: { id } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la suppression de la tache";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 9. toggleTaskStatus (TODO <-> DONE)
// ---------------------------------------------------------------------------

export async function toggleTaskStatus(id: string): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "edit");

    const current = await prisma.task.findUniqueOrThrow({
      where: { id },
      select: { status: true, title: true },
    });

    const newStatus =
      current.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;

    const task = await prisma.task.update({
      where: { id },
      data: {
        status: newStatus,
        completedAt: newStatus === TaskStatus.DONE ? new Date() : null,
      },
    });

    await logActivity(
      getUserId(user),
      "toggle_status",
      "Task",
      id,
      `Tache ${newStatus === TaskStatus.DONE ? "terminee" : "rouverte"}: ${current.title}`
    );

    revalidatePath("/admin/calendar");
    revalidatePath("/admin/tasks");
    revalidatePath(`/admin/tasks/${id}`);

    return { success: true, data: task };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors du changement de statut de la tache";
    return { success: false, error: message };
  }
}

// ============================================================
// OBJECTIVES
// ============================================================

// ---------------------------------------------------------------------------
// 10. createObjective
// ---------------------------------------------------------------------------

export async function createObjective(
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "create");

    const parsed = objectiveCreateSchema.parse(data);

    const objective = await prisma.objective.create({
      data: {
        title: parsed.title,
        targetValue: parsed.targetValue,
        userId: parsed.userId,
        unit: parsed.unit,
        period: parsed.period,
        startDate: parsed.startDate,
        endDate: parsed.endDate,
      },
    });

    await logActivity(
      getUserId(user),
      "create",
      "Objective",
      objective.id,
      `Objectif cree: ${parsed.title}`
    );

    revalidatePath("/admin/team");
    revalidatePath("/admin/calendar");

    return { success: true, data: objective };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la creation de l'objectif";
    return { success: false, error: message };
  }
}

// ---------------------------------------------------------------------------
// 11. updateObjective
// ---------------------------------------------------------------------------

export async function updateObjective(
  id: string,
  data: Record<string, unknown>
): Promise<ActionResult> {
  try {
    const user = await requirePermission("team", "edit");

    const parsed = objectiveUpdateSchema.parse(data);

    // Clean empty strings to null for optional fields
    const cleanData = Object.fromEntries(
      Object.entries(parsed).map(([key, value]) => [
        key,
        value === "" ? null : value,
      ])
    );

    const objective = await prisma.objective.update({
      where: { id },
      data: cleanData as Parameters<typeof prisma.objective.update>[0]["data"],
    });

    await logActivity(
      getUserId(user),
      "update",
      "Objective",
      objective.id,
      `Objectif mis a jour: ${objective.title}`
    );

    revalidatePath("/admin/team");
    revalidatePath("/admin/calendar");

    return { success: true, data: objective };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur lors de la mise a jour de l'objectif";
    return { success: false, error: message };
  }
}
