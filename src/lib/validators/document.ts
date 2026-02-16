import { z } from "zod";

// ============================================================
// DOCUMENT CREATE SCHEMA
// ============================================================

export const documentCreateSchema = z.object({
  name: z
    .string({ error: "Le nom est obligatoire" })
    .min(1, "Le nom est obligatoire")
    .max(200, "Le nom ne peut pas depasser 200 caracteres"),

  description: z
    .string()
    .max(500, "La description ne peut pas depasser 500 caracteres")
    .optional()
    .or(z.literal("")),

  fileUrl: z
    .string({ error: "L'URL du fichier est obligatoire" })
    .url("L'URL n'est pas valide"),

  thumbnailUrl: z
    .string()
    .url("L'URL de la miniature n'est pas valide")
    .optional()
    .or(z.literal("")),

  mimeType: z
    .string({ error: "Le type MIME est obligatoire" })
    .min(1, "Le type MIME est obligatoire"),

  sizeBytes: z.coerce
    .number({ error: "La taille doit etre un nombre" })
    .int("La taille doit etre un nombre entier")
    .nonnegative("La taille ne peut pas etre negative"),

  categoryId: z
    .string({ error: "La categorie est obligatoire" })
    .min(1, "La categorie est obligatoire"),

  clientId: z.string().optional().or(z.literal("")),

  vehicleId: z.string().optional().or(z.literal("")),

  dealId: z.string().optional().or(z.literal("")),
});

export type DocumentCreateInput = z.infer<typeof documentCreateSchema>;

// ============================================================
// DOCUMENT UPDATE SCHEMA
// ============================================================

export const documentUpdateSchema = documentCreateSchema.partial();

export type DocumentUpdateInput = z.infer<typeof documentUpdateSchema>;
