import { prisma } from "@/lib/prisma"

export async function getEmails(options: {
  clientId?: string
  page?: number
  perPage?: number
  search?: string
} = {}) {
  const { clientId, page = 1, perPage = 20, search } = options

  const where = {
    ...(clientId ? { clientId } : {}),
    ...(search
      ? {
          OR: [
            { subject: { contains: search, mode: "insensitive" as const } },
            { toEmail: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  }

  const [emails, total] = await Promise.all([
    prisma.email.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
      include: {
        client: { select: { id: true, firstName: true, lastName: true } },
        sentBy: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    prisma.email.count({ where }),
  ])

  return {
    emails,
    total,
    page,
    perPage,
    totalPages: Math.ceil(total / perPage),
  }
}

export async function getEmailById(id: string) {
  return prisma.email.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, firstName: true, lastName: true, email: true } },
      sentBy: { select: { id: true, firstName: true, lastName: true } },
    },
  })
}

export async function getEmailStats() {
  const [total, sent, delivered, bounced] = await Promise.all([
    prisma.email.count(),
    prisma.email.count({ where: { status: "SENT" } }),
    prisma.email.count({ where: { status: "DELIVERED" } }),
    prisma.email.count({ where: { status: "BOUNCED" } }),
  ])
  return { total, sent, delivered, bounced }
}

export async function getEmailsByClient(clientId: string) {
  return prisma.email.findMany({
    where: { clientId },
    orderBy: { createdAt: "desc" },
    include: {
      sentBy: { select: { id: true, firstName: true, lastName: true } },
    },
  })
}
