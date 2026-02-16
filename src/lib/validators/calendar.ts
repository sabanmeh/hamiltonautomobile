import { z } from "zod";

// ============================================================
// ENUMS
// ============================================================

const AppointmentStatusEnum = z.enum([
  "SCHEDULED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
]);

const TaskPriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

const TaskStatusEnum = z.enum(["TODO", "IN_PROGRESS", "DONE"]);

// ============================================================
// HELPERS
// ============================================================

/** Coerce a string or number into a nonnegative Decimal-compatible number */
const decimalField = (label: string) =>
  z.coerce
    .number({ error: `${label} doit etre un nombre valide` })
    .nonnegative({ message: `${label} ne peut pas etre negatif` });

/** Coerce a date string / Date object into a proper Date */
const dateField = z.coerce.date({
  error: "La date fournie n'est pas valide",
});

// ============================================================
// 1. APPOINTMENT CREATE SCHEMA
// ============================================================

export const appointmentCreateSchema = z.object({
  title: z
    .string({ error: "Le titre est obligatoire" })
    .min(1, "Le titre est obligatoire")
    .max(200, "Le titre ne peut pas depasser 200 caracteres"),

  typeId: z
    .string({ error: "Le type de rendez-vous est obligatoire" })
    .min(1, "Le type de rendez-vous est obligatoire"),

  startTime: z.coerce.date({
    error: "L'heure de debut est obligatoire et doit etre une date valide",
  }),

  endTime: z.coerce.date({
    error: "L'heure de fin est obligatoire et doit etre une date valide",
  }),

  advisorId: z
    .string({ error: "Le conseiller est obligatoire" })
    .min(1, "Le conseiller est obligatoire"),

  isAllDay: z.boolean().optional().default(false),

  isRecurring: z.boolean().optional().default(false),

  recurrenceRule: z
    .string()
    .max(200, "La regle de recurrence ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),

  recurrenceEndDate: dateField.optional(),

  clientId: z.string().optional().or(z.literal("")),

  vehicleId: z.string().optional().or(z.literal("")),

  dealId: z.string().optional().or(z.literal("")),

  location: z
    .string()
    .max(200, "Le lieu ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),

  status: AppointmentStatusEnum.optional(),

  notes: z
    .string()
    .max(5000, "Les notes ne peuvent pas depasser 5000 caracteres")
    .optional()
    .or(z.literal("")),

  isTimeBlock: z.boolean().optional().default(false),

  timeBlockLabel: z
    .string()
    .max(200, "Le libelle du bloc horaire ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;

// ============================================================
// 2. APPOINTMENT UPDATE SCHEMA
// ============================================================

export const appointmentUpdateSchema = appointmentCreateSchema.partial();

export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;

// ============================================================
// 3. TASK CREATE SCHEMA
// ============================================================

export const taskCreateSchema = z.object({
  title: z
    .string({ error: "Le titre est obligatoire" })
    .min(1, "Le titre est obligatoire")
    .max(200, "Le titre ne peut pas depasser 200 caracteres"),

  description: z
    .string()
    .max(5000, "La description ne peut pas depasser 5000 caracteres")
    .optional()
    .or(z.literal("")),

  priority: TaskPriorityEnum.optional().default("MEDIUM"),

  dueDate: dateField.optional(),

  assigneeId: z
    .string({ error: "Le responsable est obligatoire" })
    .min(1, "Le responsable est obligatoire"),

  relatedEntityType: z
    .string()
    .max(100, "Le type d'entite ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  relatedEntityId: z.string().optional().or(z.literal("")),
});

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;

// ============================================================
// 4. TASK UPDATE SCHEMA
// ============================================================

export const taskUpdateSchema = taskCreateSchema.partial().extend({
  status: TaskStatusEnum.optional(),
});

export type TaskUpdateInput = z.infer<typeof taskUpdateSchema>;

// ============================================================
// 5. OBJECTIVE CREATE SCHEMA
// ============================================================

export const objectiveCreateSchema = z.object({
  title: z
    .string({ error: "Le titre est obligatoire" })
    .min(1, "Le titre est obligatoire")
    .max(200, "Le titre ne peut pas depasser 200 caracteres"),

  targetValue: decimalField("La valeur cible"),

  userId: z
    .string({ error: "L'utilisateur est obligatoire" })
    .min(1, "L'utilisateur est obligatoire"),

  unit: z
    .string()
    .max(50, "L'unite ne peut pas depasser 50 caracteres")
    .optional()
    .default("CHF"),

  period: z
    .string({ error: "La periode est obligatoire" })
    .min(1, "La periode est obligatoire")
    .max(100, "La periode ne peut pas depasser 100 caracteres"),

  startDate: z.coerce.date({
    error: "La date de debut est obligatoire et doit etre une date valide",
  }),

  endDate: z.coerce.date({
    error: "La date de fin est obligatoire et doit etre une date valide",
  }),
});

export type ObjectiveCreateInput = z.infer<typeof objectiveCreateSchema>;

// ============================================================
// 6. OBJECTIVE UPDATE SCHEMA
// ============================================================

export const objectiveUpdateSchema = objectiveCreateSchema.partial().extend({
  currentValue: decimalField("La valeur actuelle").optional(),
});

export type ObjectiveUpdateInput = z.infer<typeof objectiveUpdateSchema>;

// ============================================================
// RE-EXPORT ENUMS for convenience
// ============================================================

export {
  AppointmentStatusEnum,
  TaskPriorityEnum,
  TaskStatusEnum,
};
