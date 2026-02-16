import { z } from "zod";

// ============================================================
// ENUMS
// ============================================================

const ClientTypeEnum = z.enum(["INDIVIDUAL", "COMPANY"]);

const LeadSourceEnum = z.enum([
  "WEBSITE",
  "PHONE",
  "WALKIN",
  "REFERRAL",
  "AUTOSCOUT",
  "OTHER",
]);

const LeadScoreEnum = z.enum(["HOT", "WARM", "COLD"]);

const LeadStatusEnum = z.enum([
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "LOST",
]);

const PreferredLanguageEnum = z.enum(["fr", "de", "en", "it", "pt"]);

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
// 1. CLIENT CREATE SCHEMA
// ============================================================

export const clientCreateSchema = z.object({
  type: ClientTypeEnum.describe("Le type de client est obligatoire"),

  // --- Individual fields ---
  firstName: z
    .string()
    .max(100, "Le prenom ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  lastName: z
    .string()
    .max(100, "Le nom ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  dateOfBirth: dateField.optional(),

  // --- Company fields ---
  companyName: z
    .string()
    .max(200, "Le nom de l'entreprise ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),

  companyVat: z
    .string()
    .max(50, "Le numero TVA ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  // --- Contact ---
  email: z
    .string()
    .email("L'adresse email n'est pas valide")
    .optional()
    .or(z.literal("")),

  phone: z
    .string()
    .max(30, "Le telephone ne peut pas depasser 30 caracteres")
    .optional()
    .or(z.literal("")),

  mobile: z
    .string()
    .max(30, "Le mobile ne peut pas depasser 30 caracteres")
    .optional()
    .or(z.literal("")),

  // --- Address ---
  address: z
    .string()
    .max(300, "L'adresse ne peut pas depasser 300 caracteres")
    .optional()
    .or(z.literal("")),

  city: z
    .string()
    .max(100, "La ville ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  postalCode: z
    .string()
    .max(20, "Le code postal ne peut pas depasser 20 caracteres")
    .optional()
    .or(z.literal("")),

  canton: z
    .string()
    .max(10, "Le canton ne peut pas depasser 10 caracteres")
    .optional()
    .or(z.literal("")),

  country: z
    .string()
    .max(10, "Le pays ne peut pas depasser 10 caracteres")
    .optional()
    .or(z.literal("")),

  // --- Preferences ---
  source: z
    .string()
    .max(100, "La source ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  preferredLanguage: PreferredLanguageEnum.optional().default("fr"),

  budget: decimalField("Le budget").optional(),

  preferredBrands: z.array(z.string()).optional().default([]),

  preferredCategories: z.array(z.string()).optional().default([]),

  currentVehicles: z.array(z.string()).optional().default([]),

  financingPreference: z
    .string()
    .max(200, "La preference de financement ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;

// ============================================================
// 2. CLIENT UPDATE SCHEMA
// ============================================================

export const clientUpdateSchema = clientCreateSchema.partial();

export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;

// ============================================================
// 3. LEAD CREATE SCHEMA
// ============================================================

export const leadCreateSchema = z.object({
  source: LeadSourceEnum.describe("La source du lead est obligatoire"),

  sourceDetail: z
    .string()
    .max(300, "Le detail de la source ne peut pas depasser 300 caracteres")
    .optional()
    .or(z.literal("")),

  firstName: z
    .string({ error: "Le prenom est obligatoire" })
    .min(1, "Le prenom est obligatoire")
    .max(100, "Le prenom ne peut pas depasser 100 caracteres"),

  lastName: z
    .string({ error: "Le nom est obligatoire" })
    .min(1, "Le nom est obligatoire")
    .max(100, "Le nom ne peut pas depasser 100 caracteres"),

  email: z
    .string({ error: "L'email est obligatoire" })
    .email("L'adresse email n'est pas valide"),

  phone: z
    .string()
    .max(30, "Le telephone ne peut pas depasser 30 caracteres")
    .optional()
    .or(z.literal("")),

  message: z
    .string()
    .max(2000, "Le message ne peut pas depasser 2000 caracteres")
    .optional()
    .or(z.literal("")),

  score: LeadScoreEnum.optional().default("WARM"),

  status: LeadStatusEnum.optional().default("NEW"),

  clientId: z.string().optional().or(z.literal("")),

  vehicleId: z.string().optional().or(z.literal("")),

  assignedToId: z.string().optional().or(z.literal("")),

  dealId: z.string().optional().or(z.literal("")),
});

export type LeadCreateInput = z.infer<typeof leadCreateSchema>;

// ============================================================
// 4. LEAD UPDATE SCHEMA
// ============================================================

export const leadUpdateSchema = leadCreateSchema.partial();

export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

// ============================================================
// 5. DEAL CREATE SCHEMA
// ============================================================

export const dealCreateSchema = z.object({
  title: z
    .string({ error: "Le titre est obligatoire" })
    .min(1, "Le titre est obligatoire")
    .max(200, "Le titre ne peut pas depasser 200 caracteres"),

  value: decimalField("La valeur").optional(),

  stageId: z
    .string({ error: "L'etape du pipeline est obligatoire" })
    .min(1, "L'etape du pipeline est obligatoire"),

  clientId: z
    .string({ error: "Le client est obligatoire" })
    .min(1, "Le client est obligatoire"),

  vehicleId: z.string().optional().or(z.literal("")),

  advisorId: z
    .string({ error: "Le conseiller est obligatoire" })
    .min(1, "Le conseiller est obligatoire"),

  offeredPrice: decimalField("Le prix propose").optional(),

  finalPrice: decimalField("Le prix final").optional(),

  financingType: z
    .string()
    .max(100, "Le type de financement ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  financingDetails: z
    .string()
    .max(5000, "Les details de financement ne peuvent pas depasser 5000 caracteres")
    .optional()
    .or(z.literal("")),

  probability: z.coerce
    .number({ error: "La probabilite doit etre un nombre" })
    .min(0, "La probabilite ne peut pas etre inferieure a 0")
    .max(100, "La probabilite ne peut pas depasser 100")
    .optional()
    .default(50),

  expectedCloseDate: dateField.optional(),

  lostReason: z
    .string()
    .max(500, "La raison de perte ne peut pas depasser 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export type DealCreateInput = z.infer<typeof dealCreateSchema>;

// ============================================================
// 6. DEAL UPDATE SCHEMA
// ============================================================

export const dealUpdateSchema = dealCreateSchema.partial();

export type DealUpdateInput = z.infer<typeof dealUpdateSchema>;

// ============================================================
// 7. DEAL STAGE CHANGE SCHEMA
// ============================================================

export const dealStageChangeSchema = z.object({
  toStageId: z
    .string({ error: "L'etape cible est obligatoire" })
    .min(1, "L'etape cible est obligatoire"),

  note: z
    .string()
    .max(500, "La note ne peut pas depasser 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export type DealStageChangeInput = z.infer<typeof dealStageChangeSchema>;

// ============================================================
// 8. INTERNAL NOTE SCHEMA
// ============================================================

export const internalNoteSchema = z.object({
  content: z
    .string({ error: "Le contenu de la note est obligatoire" })
    .min(1, "Le contenu de la note est obligatoire")
    .max(5000, "La note ne peut pas depasser 5000 caracteres"),

  isPinned: z.boolean().optional(),
});

export type InternalNoteInput = z.infer<typeof internalNoteSchema>;

// ============================================================
// RE-EXPORT ENUMS for convenience
// ============================================================

export {
  ClientTypeEnum,
  LeadSourceEnum,
  LeadScoreEnum,
  LeadStatusEnum,
  PreferredLanguageEnum,
};
