import { prisma } from "@/lib/prisma";
import {
  AppointmentStatus,
  TaskStatus,
  TaskPriority,
} from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";

// ---------------------------------------------------------------------------
// Types – Appointments
// ---------------------------------------------------------------------------

export interface GetAppointmentsParams {
  advisorId?: string;
  startDate?: Date;
  endDate?: Date;
  status?: AppointmentStatus;
  typeId?: string;
}

// ---------------------------------------------------------------------------
// Types – Tasks
// ---------------------------------------------------------------------------

export interface GetTasksParams {
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  overdue?: boolean;
  search?: string;
}

// ---------------------------------------------------------------------------
// Types – Stats
// ---------------------------------------------------------------------------

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

export interface CalendarStats {
  todayAppointments: number;
  weekAppointments: number;
  pendingTasks: number;
  overdueTasks: number;
}

// ---------------------------------------------------------------------------
// 1. getAppointments – filterable appointment list
// ---------------------------------------------------------------------------

export async function getAppointments(
  params: GetAppointmentsParams = {}
) {
  const { advisorId, startDate, endDate, status, typeId } = params;

  const where: Prisma.AppointmentWhereInput = {};

  if (advisorId) {
    where.advisorId = advisorId;
  }

  if (startDate || endDate) {
    where.startTime = {};
    if (startDate) {
      where.startTime.gte = startDate;
    }
    if (endDate) {
      where.startTime.lte = endDate;
    }
  }

  if (status) {
    where.status = status;
  }

  if (typeId) {
    where.typeId = typeId;
  }

  return prisma.appointment.findMany({
    where,
    orderBy: { startTime: "asc" },
    include: {
      type: true,
      advisor: true,
      client: true,
      vehicle: true,
      deal: true,
    },
  });
}

// ---------------------------------------------------------------------------
// 2. getAppointmentById – single appointment with all relations
// ---------------------------------------------------------------------------

export async function getAppointmentById(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: {
      type: true,
      advisor: true,
      createdBy: true,
      client: true,
      vehicle: true,
      deal: true,
    },
  });
}

// ---------------------------------------------------------------------------
// 3. getAppointmentTypes – all active types ordered by name
// ---------------------------------------------------------------------------

export async function getAppointmentTypes() {
  return prisma.appointmentType.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}

// ---------------------------------------------------------------------------
// 4. getTasks – filterable task list
// ---------------------------------------------------------------------------

export async function getTasks(params: GetTasksParams = {}) {
  const { assigneeId, status, priority, overdue, search } = params;

  const where: Prisma.TaskWhereInput = {};

  if (assigneeId) {
    where.assigneeId = assigneeId;
  }

  if (status) {
    where.status = status;
  }

  if (priority) {
    where.priority = priority;
  }

  if (overdue) {
    where.dueDate = { lt: new Date() };
    where.status = { not: TaskStatus.DONE };
  }

  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ];
  }

  // Custom ordering: dueDate ascending (nulls last), then priority descending
  const priorityOrder: Record<string, number> = {
    URGENT: 0,
    HIGH: 1,
    MEDIUM: 2,
    LOW: 3,
  };

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [
      { dueDate: { sort: "asc", nulls: "last" } },
    ],
    include: {
      assignee: true,
      createdBy: true,
    },
  });

  // Secondary sort by priority descending (URGENT first, LOW last)
  tasks.sort((a, b) => {
    // If dueDate is the same (or both null), sort by priority
    const dateA = a.dueDate?.getTime() ?? Infinity;
    const dateB = b.dueDate?.getTime() ?? Infinity;
    if (dateA === dateB) {
      return (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2);
    }
    return 0;
  });

  return tasks;
}

// ---------------------------------------------------------------------------
// 5. getTaskById – single task with relations
// ---------------------------------------------------------------------------

export async function getTaskById(id: string) {
  return prisma.task.findUnique({
    where: { id },
    include: {
      assignee: true,
      createdBy: true,
    },
  });
}

// ---------------------------------------------------------------------------
// 6. getTaskStats – task counts summary
// ---------------------------------------------------------------------------

export async function getTaskStats(userId?: string): Promise<TaskStats> {
  const baseWhere: Prisma.TaskWhereInput = {};

  if (userId) {
    baseWhere.assigneeId = userId;
  }

  const [total, todo, inProgress, done, overdue] = await Promise.all([
    prisma.task.count({ where: baseWhere }),

    prisma.task.count({
      where: { ...baseWhere, status: TaskStatus.TODO },
    }),

    prisma.task.count({
      where: { ...baseWhere, status: TaskStatus.IN_PROGRESS },
    }),

    prisma.task.count({
      where: { ...baseWhere, status: TaskStatus.DONE },
    }),

    prisma.task.count({
      where: {
        ...baseWhere,
        dueDate: { lt: new Date() },
        status: { not: TaskStatus.DONE },
      },
    }),
  ]);

  return { total, todo, inProgress, done, overdue };
}

// ---------------------------------------------------------------------------
// 7. getObjectives – objectives list, optionally filtered by userId
// ---------------------------------------------------------------------------

export async function getObjectives(userId?: string) {
  const where: Prisma.ObjectiveWhereInput = {};

  if (userId) {
    where.userId = userId;
  }

  return prisma.objective.findMany({
    where,
    include: {
      user: true,
    },
    orderBy: { endDate: "asc" },
  });
}

// ---------------------------------------------------------------------------
// 8. getCalendarStats – dashboard KPI data
// ---------------------------------------------------------------------------

export async function getCalendarStats(): Promise<CalendarStats> {
  const now = new Date();

  // Start of today (midnight)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // End of today (23:59:59.999)
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  // Start of the week (Monday)
  const dayOfWeek = now.getDay(); // 0 = Sunday
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const startOfWeek = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - diffToMonday
  );
  // End of the week (Sunday 23:59:59.999)
  const endOfWeek = new Date(
    startOfWeek.getFullYear(),
    startOfWeek.getMonth(),
    startOfWeek.getDate() + 6,
    23,
    59,
    59,
    999
  );

  const [todayAppointments, weekAppointments, pendingTasks, overdueTasks] =
    await Promise.all([
      // Appointments today
      prisma.appointment.count({
        where: {
          startTime: { gte: startOfToday, lte: endOfToday },
          status: { notIn: [AppointmentStatus.CANCELLED] },
        },
      }),

      // Appointments this week
      prisma.appointment.count({
        where: {
          startTime: { gte: startOfWeek, lte: endOfWeek },
          status: { notIn: [AppointmentStatus.CANCELLED] },
        },
      }),

      // Pending tasks (TODO or IN_PROGRESS)
      prisma.task.count({
        where: {
          status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
        },
      }),

      // Overdue tasks
      prisma.task.count({
        where: {
          dueDate: { lt: now },
          status: { not: TaskStatus.DONE },
        },
      }),
    ]);

  return {
    todayAppointments,
    weekAppointments,
    pendingTasks,
    overdueTasks,
  };
}

// ---------------------------------------------------------------------------
// 9. getAdvisorsForCalendar – users with calendar permissions
// ---------------------------------------------------------------------------

export async function getAdvisorsForCalendar() {
  return prisma.user.findMany({
    where: {
      isActive: true,
      role: {
        permissions: {
          some: {
            module: "calendar",
          },
        },
      },
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
    },
    orderBy: { lastName: "asc" },
  });
}
