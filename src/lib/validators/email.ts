import { z } from "zod"

export const sendEmailSchema = z.object({
  toEmail: z.string().email({ error: "Email invalide" }),
  subject: z.string().min(1, { error: "Le sujet est obligatoire" }),
  bodyHtml: z.string().min(1, { error: "Le contenu est obligatoire" }),
  clientId: z.string().optional(),
})

export const contactFormSchema = z.object({
  firstName: z.string().min(1, { error: "Le prenom est obligatoire" }),
  lastName: z.string().min(1, { error: "Le nom est obligatoire" }),
  email: z.string().email({ error: "Email invalide" }),
  phone: z.string().optional(),
  message: z.string().min(10, { error: "Le message doit contenir au moins 10 caracteres" }),
  vehicleReference: z.string().optional(),
})
