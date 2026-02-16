import { z } from "zod";

// ============================================================
// ENUMS
// ============================================================

const VehicleStatusEnum = z.enum([
  "TRANSIT",
  "PREPARATION",
  "STOCK",
  "RESERVED",
  "SOLD",
  "DELIVERED",
]);

const FuelTypeEnum = z.enum([
  "PETROL",
  "DIESEL",
  "HYBRID",
  "PLUGIN_HYBRID",
  "ELECTRIC",
  "LPG",
  "CNG",
  "HYDROGEN",
]);

const TransmissionTypeEnum = z.enum([
  "MANUAL",
  "AUTOMATIC",
  "SEMI_AUTO",
  "CVT",
]);

const FinancialEntryTypeEnum = z.enum([
  "PURCHASE",
  "REPAIR",
  "TRANSPORT",
  "PREPARATION",
  "INSPECTION",
  "TAX",
  "INSURANCE",
  "SALE",
  "CONSIGNMENT_FEE",
  "OTHER",
]);

// ============================================================
// HELPERS
// ============================================================

const currentYear = new Date().getFullYear();

/** Coerce a string or number into a positive Decimal-compatible number */
const decimalField = (label: string) =>
  z.coerce
    .number({ error: `${label} doit etre un nombre valide` })
    .nonnegative({ message: `${label} ne peut pas etre negatif` });

/** Coerce a date string / Date object into a proper Date */
const dateField = z.coerce.date({
  error: "La date fournie n'est pas valide",
});

// ============================================================
// 1. VEHICLE CREATE SCHEMA
// ============================================================

export const vehicleCreateSchema = z.object({
  // --- Required fields ---
  brand: z
    .string({ error: "La marque est obligatoire" })
    .min(1, "La marque est obligatoire")
    .max(100, "La marque ne peut pas depasser 100 caracteres"),

  model: z
    .string({ error: "Le modele est obligatoire" })
    .min(1, "Le modele est obligatoire")
    .max(100, "Le modele ne peut pas depasser 100 caracteres"),

  year: z.coerce
    .number({ error: "L'annee doit etre un nombre" })
    .int("L'annee doit etre un nombre entier")
    .min(1900, "L'annee doit etre superieure ou egale a 1900")
    .max(currentYear + 1, `L'annee ne peut pas depasser ${currentYear + 1}`),

  categoryId: z
    .string({ error: "La categorie est obligatoire" })
    .min(1, "La categorie est obligatoire"),

  mileage: z.coerce
    .number({ error: "Le kilometrage doit etre un nombre" })
    .int("Le kilometrage doit etre un nombre entier")
    .nonnegative("Le kilometrage ne peut pas etre negatif"),

  fuelType: FuelTypeEnum.describe("Le type de carburant est obligatoire"),

  transmission: TransmissionTypeEnum.describe(
    "Le type de transmission est obligatoire"
  ),

  // --- Optional string fields ---
  variant: z
    .string()
    .max(100, "La variante ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  vin: z
    .string()
    .max(17, "Le VIN ne peut pas depasser 17 caracteres")
    .optional()
    .or(z.literal("")),

  registrationNumber: z
    .string()
    .max(20, "Le numero d'immatriculation ne peut pas depasser 20 caracteres")
    .optional()
    .or(z.literal("")),

  bodyType: z
    .string()
    .max(50, "Le type de carrosserie ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  drivetrain: z
    .string()
    .max(50, "La transmission ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  engineDescription: z
    .string()
    .max(200, "La description du moteur ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),

  euroClass: z
    .string()
    .max(20, "La norme Euro ne peut pas depasser 20 caracteres")
    .optional()
    .or(z.literal("")),

  exteriorColor: z
    .string()
    .max(50, "La couleur exterieure ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  interiorColor: z
    .string()
    .max(50, "La couleur interieure ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  interiorMaterial: z
    .string()
    .max(50, "Le materiau interieur ne peut pas depasser 50 caracteres")
    .optional()
    .or(z.literal("")),

  // --- Optional numeric fields (engine / performance) ---
  engineSize: z.coerce
    .number()
    .positive("La cylindree doit etre positive")
    .optional(),

  horsePower: z.coerce
    .number()
    .int("La puissance doit etre un nombre entier")
    .positive("La puissance doit etre positive")
    .optional(),

  torque: z.coerce
    .number()
    .int("Le couple doit etre un nombre entier")
    .positive("Le couple doit etre positif")
    .optional(),

  cylinders: z.coerce
    .number()
    .int("Le nombre de cylindres doit etre un nombre entier")
    .positive("Le nombre de cylindres doit etre positif")
    .max(16, "Le nombre de cylindres ne peut pas depasser 16")
    .optional(),

  topSpeed: z.coerce
    .number()
    .int("La vitesse maximale doit etre un nombre entier")
    .positive("La vitesse maximale doit etre positive")
    .optional(),

  acceleration: z.coerce
    .number()
    .positive("L'acceleration doit etre positive")
    .optional(),

  co2Emissions: z.coerce
    .number()
    .int("Les emissions CO2 doivent etre un nombre entier")
    .nonnegative("Les emissions CO2 ne peuvent pas etre negatives")
    .optional(),

  fuelConsumption: z.coerce
    .number()
    .nonnegative("La consommation ne peut pas etre negative")
    .optional(),

  doors: z.coerce
    .number()
    .int("Le nombre de portes doit etre un nombre entier")
    .min(1, "Le nombre de portes doit etre au moins 1")
    .max(6, "Le nombre de portes ne peut pas depasser 6")
    .optional(),

  seats: z.coerce
    .number()
    .int("Le nombre de sieges doit etre un nombre entier")
    .min(1, "Le nombre de sieges doit etre au moins 1")
    .max(12, "Le nombre de sieges ne peut pas depasser 12")
    .optional(),

  // --- Status ---
  status: VehicleStatusEnum.optional(),

  // --- Pricing ---
  purchasePrice: decimalField("Le prix d'achat").optional(),
  sellingPrice: decimalField("Le prix de vente").optional(),
  minPrice: decimalField("Le prix minimum").optional(),
  isNegotiable: z.boolean().optional(),
  vatIncluded: z.boolean().optional(),
  vatRate: z.coerce
    .number()
    .min(0, "Le taux TVA ne peut pas etre negatif")
    .max(100, "Le taux TVA ne peut pas depasser 100%")
    .optional(),

  // --- Consignment ---
  isConsignment: z.boolean().optional(),
  consignorId: z.string().optional().or(z.literal("")),
  consignmentFeePercent: z.coerce
    .number()
    .min(0, "Le pourcentage de commission ne peut pas etre negatif")
    .max(100, "Le pourcentage de commission ne peut pas depasser 100%")
    .optional(),
  consignmentStartDate: dateField.optional(),
  consignmentEndDate: dateField.optional(),

  // --- Dates ---
  purchaseDate: dateField.optional(),
  arrivalDate: dateField.optional(),
  firstRegistration: dateField.optional(),
  lastInspection: dateField.optional(),
  warrantyExpiry: dateField.optional(),

  // --- Descriptions ---
  description: z.string().optional().or(z.literal("")),
  descriptionDe: z.string().optional().or(z.literal("")),
  descriptionEn: z.string().optional().or(z.literal("")),
  descriptionIt: z.string().optional().or(z.literal("")),
  descriptionPt: z.string().optional().or(z.literal("")),

  // --- Arrays ---
  highlightedFeatures: z.array(z.string()).optional().default([]),
  options: z.array(z.string()).optional().default([]),

  // --- Misc ---
  virtualTourUrl: z
    .string()
    .url("L'URL de la visite virtuelle n'est pas valide")
    .optional()
    .or(z.literal("")),

  metaTitle: z
    .string()
    .max(100, "Le meta titre ne peut pas depasser 100 caracteres")
    .optional()
    .or(z.literal("")),

  metaDescription: z
    .string()
    .max(300, "La meta description ne peut pas depasser 300 caracteres")
    .optional()
    .or(z.literal("")),

  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isNew: z.boolean().optional(),
});

export type VehicleCreateInput = z.infer<typeof vehicleCreateSchema>;

// ============================================================
// 2. VEHICLE UPDATE SCHEMA
// ============================================================

export const vehicleUpdateSchema = vehicleCreateSchema.partial();

export type VehicleUpdateInput = z.infer<typeof vehicleUpdateSchema>;

// ============================================================
// 3. VEHICLE FILTER SCHEMA
// ============================================================

export const vehicleFilterSchema = z.object({
  brand: z.string().optional(),
  status: z.array(VehicleStatusEnum).optional(),
  fuelType: z.array(FuelTypeEnum).optional(),
  transmission: z.array(TransmissionTypeEnum).optional(),
  categoryId: z.string().optional(),

  yearMin: z.coerce
    .number()
    .int()
    .min(1900, "L'annee minimum doit etre superieure ou egale a 1900")
    .optional(),
  yearMax: z.coerce
    .number()
    .int()
    .max(
      currentYear + 1,
      `L'annee maximum ne peut pas depasser ${currentYear + 1}`
    )
    .optional(),

  priceMin: z.coerce
    .number()
    .nonnegative("Le prix minimum ne peut pas etre negatif")
    .optional(),
  priceMax: z.coerce
    .number()
    .nonnegative("Le prix maximum ne peut pas etre negatif")
    .optional(),

  mileageMin: z.coerce
    .number()
    .int()
    .nonnegative("Le kilometrage minimum ne peut pas etre negatif")
    .optional(),
  mileageMax: z.coerce
    .number()
    .int()
    .nonnegative("Le kilometrage maximum ne peut pas etre negatif")
    .optional(),

  search: z
    .string()
    .max(200, "La recherche ne peut pas depasser 200 caracteres")
    .optional(),

  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export type VehicleFilterInput = z.infer<typeof vehicleFilterSchema>;

// ============================================================
// 4. VEHICLE STATUS CHANGE SCHEMA
// ============================================================

export const vehicleStatusChangeSchema = z.object({
  toStatus: VehicleStatusEnum.describe("Le nouveau statut est obligatoire"),

  note: z
    .string()
    .max(500, "La note ne peut pas depasser 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export type VehicleStatusChangeInput = z.infer<
  typeof vehicleStatusChangeSchema
>;

// ============================================================
// 5. VEHICLE FINANCIAL SCHEMA
// ============================================================

export const vehicleFinancialSchema = z.object({
  type: FinancialEntryTypeEnum.describe(
    "Le type d'entree financiere est obligatoire"
  ),

  description: z
    .string({ error: "La description est obligatoire" })
    .min(1, "La description est obligatoire")
    .max(500, "La description ne peut pas depasser 500 caracteres"),

  amount: z.coerce
    .number({ error: "Le montant doit etre un nombre" })
    .positive("Le montant doit etre superieur a zero"),

  isExpense: z.boolean({
    error: "Le type (depense/recette) est obligatoire",
  }),

  date: z.coerce.date({
    error: "La date fournie n'est pas valide",
  }),

  receiptUrl: z
    .string()
    .url("L'URL du justificatif n'est pas valide")
    .optional()
    .or(z.literal("")),
});

export type VehicleFinancialInput = z.infer<typeof vehicleFinancialSchema>;

// ============================================================
// 6. VEHICLE PHOTO SCHEMA
// ============================================================

export const vehiclePhotoSchema = z.object({
  url: z
    .string({ error: "L'URL de la photo est obligatoire" })
    .url("L'URL de la photo n'est pas valide"),

  thumbnailUrl: z
    .string()
    .url("L'URL de la miniature n'est pas valide")
    .optional()
    .or(z.literal("")),

  alt: z
    .string()
    .max(200, "Le texte alternatif ne peut pas depasser 200 caracteres")
    .optional()
    .or(z.literal("")),

  sortOrder: z.coerce
    .number({ error: "L'ordre de tri doit etre un nombre" })
    .int("L'ordre de tri doit etre un nombre entier")
    .nonnegative("L'ordre de tri ne peut pas etre negatif"),

  isMain: z.boolean({
    error: "Veuillez indiquer si c'est la photo principale",
  }),
});

export type VehiclePhotoInput = z.infer<typeof vehiclePhotoSchema>;

// ============================================================
// RE-EXPORT ENUMS for convenience
// ============================================================

export {
  VehicleStatusEnum,
  FuelTypeEnum,
  TransmissionTypeEnum,
  FinancialEntryTypeEnum,
};
