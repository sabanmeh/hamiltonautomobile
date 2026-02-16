"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Search,
  Send,
  Mail,
  ArrowUpRight,
  ArrowDownLeft,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import { cn, formatDate } from "@/lib/utils"
import { sendEmail } from "@/lib/actions/email"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface Email {
  id: string
  direction: string
  fromEmail: string
  toEmail: string
  subject: string
  bodyHtml: string | null
  status: string
  sentAt: string | null
  createdAt: string
  client: { id: string; firstName: string; lastName: string } | null
  sentBy: { id: string; firstName: string; lastName: string } | null
}

interface EmailListClientProps {
  emails: Email[]
  total: number
  page: number
  perPage: number
  totalPages: number
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-50 text-gray-700 border-gray-200",
  SENT: "bg-blue-50 text-blue-700 border-blue-200",
  DELIVERED: "bg-green-50 text-green-700 border-green-200",
  BOUNCED: "bg-red-50 text-red-700 border-red-200",
  FAILED: "bg-red-50 text-red-700 border-red-200",
}

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Brouillon",
  SENT: "Envoye",
  DELIVERED: "Livre",
  BOUNCED: "Rebond",
  FAILED: "Echoue",
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EmailListClient({
  emails,
  total,
  page,
  perPage,
  totalPages,
}: EmailListClientProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState("")
  const [showCompose, setShowCompose] = useState(false)
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null)

  // Compose form state
  const [toEmail, setToEmail] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    router.push(`/admin/emails?${params.toString()}`)
  }

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    params.set("page", String(newPage))
    router.push(`/admin/emails?${params.toString()}`)
  }

  const handleSend = () => {
    if (!toEmail || !subject || !body) {
      toast.error("Tous les champs sont obligatoires")
      return
    }

    startTransition(async () => {
      const result = await sendEmail({
        toEmail,
        subject,
        bodyHtml: `<div style="font-family:system-ui;line-height:1.6;">${body.replace(/\n/g, "<br>")}</div>`,
      })
      if (result.success) {
        toast.success("Email envoye avec succes")
        setShowCompose(false)
        setToEmail("")
        setSubject("")
        setBody("")
        router.refresh()
      } else {
        toast.error(result.error)
      }
    })
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-admin-text-secondary" />
          <Input
            placeholder="Rechercher par sujet ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSearch() }}
            className="pl-9"
          />
        </div>
        <Button onClick={() => setShowCompose(!showCompose)}>
          <Send className="h-4 w-4" />
          Nouvel email
        </Button>
      </div>

      {/* Compose form */}
      {showCompose && (
        <Card className="border-admin-border">
          <CardHeader>
            <CardTitle className="text-lg">Envoyer un email</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Destinataire</Label>
              <Input
                type="email"
                placeholder="email@exemple.com"
                value={toEmail}
                onChange={(e) => setToEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Sujet</Label>
              <Input
                placeholder="Sujet de l'email"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                placeholder="Contenu du message..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={6}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCompose(false)}>
                Annuler
              </Button>
              <Button onClick={handleSend} disabled={isPending}>
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Envoyer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Email list */}
        <Card className="border-admin-border">
          <CardContent className="p-0">
            {emails.length === 0 ? (
              <div className="py-12 text-center text-admin-text-secondary">
                <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Aucun email</p>
              </div>
            ) : (
              <div className="divide-y divide-admin-border">
                {emails.map((email) => (
                  <div
                    key={email.id}
                    className={cn(
                      "p-4 cursor-pointer hover:bg-gray-50/50 transition-colors",
                      selectedEmail?.id === email.id && "bg-blue-50/50"
                    )}
                    onClick={() => setSelectedEmail(email)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {email.direction === "OUTBOUND" ? (
                          <ArrowUpRight className="h-4 w-4 text-blue-500 shrink-0" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4 text-green-500 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-admin-text-primary truncate">
                            {email.subject}
                          </p>
                          <p className="text-xs text-admin-text-secondary truncate">
                            {email.direction === "OUTBOUND" ? `A: ${email.toEmail}` : `De: ${email.fromEmail}`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge
                          variant="outline"
                          className={cn("text-[10px]", STATUS_COLORS[email.status])}
                        >
                          {STATUS_LABELS[email.status] ?? email.status}
                        </Badge>
                        <span className="text-[10px] text-admin-text-secondary whitespace-nowrap">
                          {formatDate(email.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Email detail */}
        <Card className="border-admin-border">
          <CardContent className="p-6">
            {selectedEmail ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-admin-text-primary">
                    {selectedEmail.subject}
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant="outline"
                      className={cn("text-xs", STATUS_COLORS[selectedEmail.status])}
                    >
                      {STATUS_LABELS[selectedEmail.status] ?? selectedEmail.status}
                    </Badge>
                    <span className="text-xs text-admin-text-secondary">
                      {formatDate(selectedEmail.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="text-sm space-y-1">
                  <p className="text-admin-text-secondary">
                    <span className="font-medium">De:</span> {selectedEmail.fromEmail}
                  </p>
                  <p className="text-admin-text-secondary">
                    <span className="font-medium">A:</span> {selectedEmail.toEmail}
                  </p>
                  {selectedEmail.client && (
                    <p className="text-admin-text-secondary">
                      <span className="font-medium">Client:</span>{" "}
                      {selectedEmail.client.firstName} {selectedEmail.client.lastName}
                    </p>
                  )}
                  {selectedEmail.sentBy && (
                    <p className="text-admin-text-secondary">
                      <span className="font-medium">Envoye par:</span>{" "}
                      {selectedEmail.sentBy.firstName} {selectedEmail.sentBy.lastName}
                    </p>
                  )}
                </div>
                <div className="border-t border-admin-border pt-4">
                  {selectedEmail.bodyHtml ? (
                    <div
                      className="prose prose-sm max-w-none text-admin-text-primary"
                      dangerouslySetInnerHTML={{ __html: selectedEmail.bodyHtml }}
                    />
                  ) : (
                    <p className="text-sm text-admin-text-secondary italic">
                      Aucun contenu
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-admin-text-secondary">
                <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Selectionnez un email pour voir les details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-admin-text-secondary">
            {total} email(s) — Page {page} sur {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
