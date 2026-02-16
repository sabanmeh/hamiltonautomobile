"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { createUser, updateUser } from "@/lib/actions/staff"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface StaffFormProps {
  mode: "create" | "edit"
  user?: {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
    roleId: string
    isActive: boolean
  }
  roles: Array<{ id: string; name: string; slug: string }>
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StaffForm({ mode, user, roles }: StaffFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [firstName, setFirstName] = useState(user?.firstName ?? "")
  const [lastName, setLastName] = useState(user?.lastName ?? "")
  const [email, setEmail] = useState(user?.email ?? "")
  const [phone, setPhone] = useState(user?.phone ?? "")
  const [password, setPassword] = useState("")
  const [roleId, setRoleId] = useState(user?.roleId ?? "")
  const [isActive, setIsActive] = useState(user?.isActive ?? true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() || !lastName.trim()) {
      toast.error("Le prenom et le nom sont obligatoires")
      return
    }
    if (!email.trim()) {
      toast.error("L'email est obligatoire")
      return
    }
    if (!roleId) {
      toast.error("Le role est obligatoire")
      return
    }
    if (mode === "create" && !password) {
      toast.error("Le mot de passe est obligatoire")
      return
    }

    const data: Record<string, unknown> = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      roleId,
      isActive,
    }
    if (password) data.password = password

    startTransition(async () => {
      const result =
        mode === "create"
          ? await createUser(data)
          : await updateUser(user!.id, data)

      if (result.success) {
        toast.success(
          mode === "create"
            ? "Employe cree avec succes"
            : "Employe mis a jour avec succes"
        )
        router.push("/admin/equipe")
      } else {
        toast.error(result.error ?? "Une erreur est survenue")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="border-admin-border">
        <CardHeader>
          <CardTitle className="text-lg">
            {mode === "create" ? "Informations de l'employe" : "Modifier l'employe"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="staff-firstname">Prenom *</Label>
              <Input
                id="staff-firstname"
                placeholder="Prenom"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-lastname">Nom *</Label>
              <Input
                id="staff-lastname"
                placeholder="Nom"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="staff-email">Email *</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="email@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="staff-phone">Telephone</Label>
              <Input
                id="staff-phone"
                placeholder="+41 XX XXX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="staff-password">
                Mot de passe {mode === "create" ? "*" : "(laisser vide pour ne pas changer)"}
              </Label>
              <Input
                id="staff-password"
                type="password"
                placeholder={mode === "create" ? "Min. 8 caracteres" : "••••••••"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                {...(mode === "create" ? { required: true, minLength: 8 } : {})}
              />
            </div>
            <div className="space-y-2">
              <Label>Role *</Label>
              <Select value={roleId} onValueChange={setRoleId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir un role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={role.id}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="staff-active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="staff-active" className="cursor-pointer">
              Compte actif
            </Label>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/equipe")}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "create" ? "Creer l'employe" : "Enregistrer"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  )
}
