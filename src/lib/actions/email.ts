"use server"

import { prisma } from "@/lib/prisma"
import { resend, EMAIL_FROM } from "@/lib/resend"
import { requireAuth } from "@/lib/auth"
import { sendEmailSchema, contactFormSchema } from "@/lib/validators/email"

// ---------------------------------------------------------------------------
// Send email from admin
// ---------------------------------------------------------------------------

export async function sendEmail(data: Record<string, unknown>) {
  try {
    const user = await requireAuth()
    const parsed = sendEmailSchema.parse(data)

    // Send via Resend
    const { data: resendData, error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: [parsed.toEmail],
      subject: parsed.subject,
      html: parsed.bodyHtml,
    })

    if (error) {
      return { success: false as const, error: error.message }
    }

    // Save to DB
    await prisma.email.create({
      data: {
        resendId: resendData?.id ?? null,
        direction: "OUTBOUND",
        fromEmail: EMAIL_FROM,
        toEmail: parsed.toEmail,
        subject: parsed.subject,
        bodyHtml: parsed.bodyHtml,
        bodyText: parsed.bodyHtml.replace(/<[^>]*>/g, ""),
        status: "SENT",
        sentAt: new Date(),
        clientId: parsed.clientId ?? null,
        sentById: (user as Record<string, unknown>).id as string,
      },
    })

    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur d'envoi" }
  }
}

// ---------------------------------------------------------------------------
// Contact form submission (public)
// ---------------------------------------------------------------------------

export async function submitContactForm(data: Record<string, unknown>) {
  try {
    const parsed = contactFormSchema.parse(data)

    // Create or find client
    let client = await prisma.client.findFirst({
      where: { email: parsed.email },
    })

    if (!client) {
      client = await prisma.client.create({
        data: {
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          email: parsed.email,
          phone: parsed.phone ?? null,
          type: "INDIVIDUAL",
        },
      })
    }

    // Create lead
    await prisma.lead.create({
      data: {
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        email: parsed.email,
        phone: parsed.phone ?? null,
        message: parsed.message,
        source: "WEBSITE",
        score: "WARM",
        status: "NEW",
        clientId: client.id,
        vehicleId: parsed.vehicleReference || null,
      },
    })

    // Send confirmation email to client
    try {
      const { data: resendData } = await resend.emails.send({
        from: EMAIL_FROM,
        to: [parsed.email],
        subject: "Merci pour votre message — Hamilton Automobile AG",
        html: buildConfirmationEmail(parsed.firstName),
      })

      await prisma.email.create({
        data: {
          resendId: resendData?.id ?? null,
          direction: "OUTBOUND",
          fromEmail: EMAIL_FROM,
          toEmail: parsed.email,
          subject: "Merci pour votre message — Hamilton Automobile AG",
          bodyHtml: buildConfirmationEmail(parsed.firstName),
          status: "SENT",
          sentAt: new Date(),
          clientId: client.id,
          templateName: "contact-confirmation",
        },
      })
    } catch {
      // Email send failure should not break the form submission
    }

    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur de validation" }
  }
}

// ---------------------------------------------------------------------------
// Update email status (webhook)
// ---------------------------------------------------------------------------

export async function updateEmailStatus(
  resendId: string,
  status: "DELIVERED" | "BOUNCED" | "FAILED",
  openedAt?: Date
) {
  try {
    const email = await prisma.email.findUnique({ where: { resendId } })
    if (!email) return { success: false as const, error: "Email introuvable" }

    await prisma.email.update({
      where: { resendId },
      data: {
        status,
        ...(openedAt ? { openedAt } : {}),
      },
    })

    return { success: true as const }
  } catch (error) {
    return { success: false as const, error: error instanceof Error ? error.message : "Erreur" }
  }
}

// ---------------------------------------------------------------------------
// Email templates
// ---------------------------------------------------------------------------

function buildConfirmationEmail(firstName: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0A0A0A;font-family:system-ui,-apple-system,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0A0A0A;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#111111;border-radius:12px;border:1px solid #262626;">
          <tr>
            <td style="padding:40px;">
              <h1 style="color:#E8E8E8;font-size:24px;font-weight:400;margin:0 0 24px 0;letter-spacing:-0.02em;">
                Hamilton Automobile AG
              </h1>
              <p style="color:#F5F5F5;font-size:16px;line-height:1.6;margin:0 0 16px 0;">
                Bonjour ${firstName},
              </p>
              <p style="color:#A3A3A3;font-size:16px;line-height:1.6;margin:0 0 16px 0;">
                Nous avons bien recu votre message et nous vous en remercions.
              </p>
              <p style="color:#A3A3A3;font-size:16px;line-height:1.6;margin:0 0 16px 0;">
                Un membre de notre equipe vous contactera dans les plus brefs delais pour repondre a votre demande.
              </p>
              <p style="color:#A3A3A3;font-size:16px;line-height:1.6;margin:0 0 32px 0;">
                En attendant, n'hesitez pas a consulter notre inventaire de vehicules en ligne.
              </p>
              <table cellpadding="0" cellspacing="0" style="margin:0 0 32px 0;">
                <tr>
                  <td style="background:linear-gradient(135deg,#E8E8E8,#C0C0C0,#8A8A8A);border-radius:8px;padding:1px;">
                    <a href="https://hamiltoncar.ch/vehicules" style="display:block;padding:12px 24px;background-color:#1A1A1A;border-radius:7px;color:#E8E8E8;text-decoration:none;font-size:14px;font-weight:500;">
                      Voir nos vehicules
                    </a>
                  </td>
                </tr>
              </table>
              <hr style="border:none;border-top:1px solid #262626;margin:0 0 24px 0;">
              <p style="color:#737373;font-size:12px;line-height:1.5;margin:0;">
                Hamilton Automobile AG<br>
                Rennaz, Suisse<br>
                info@hamiltoncar.ch
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
