"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"

import { cn, formatDate } from "@/lib/utils"

import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
} from "@/components/ui/card"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface StaffListClientProps {
  users: Array<{
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string | null
    isActive: boolean
    lastLoginAt: string | null
    createdAt: string
    role: { id: string; name: string; slug: string }
    _count: { assignedLeads: number; assignedDeals: number; tasks: number }
  }>
  roles: Array<{ id: string; name: string; slug: string }>
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function StaffListClient({ users, roles }: StaffListClientProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const filtered = users.filter((u) => {
    const matchesSearch =
      !search ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === "all" || u.role.id === roleFilter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && u.isActive) ||
      (statusFilter === "inactive" && !u.isActive)
    return matchesSearch && matchesRole && matchesStatus
  })

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-admin-text-secondary" />
          <Input
            placeholder="Rechercher par nom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les roles</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="active">Actifs</SelectItem>
            <SelectItem value="inactive">Inactifs</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      <Card className="border-admin-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-admin-border bg-gray-50/50">
                  <th className="text-left py-3 px-4 font-medium text-admin-text-secondary">Employe</th>
                  <th className="text-left py-3 px-4 font-medium text-admin-text-secondary">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-admin-text-secondary">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-admin-text-secondary">Statut</th>
                  <th className="text-left py-3 px-4 font-medium text-admin-text-secondary">Derniere connexion</th>
                  <th className="text-right py-3 px-4 font-medium text-admin-text-secondary">Stats</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-admin-text-secondary">
                      Aucun employe trouve
                    </td>
                  </tr>
                ) : (
                  filtered.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-admin-border last:border-0 hover:bg-gray-50/50 cursor-pointer transition-colors"
                      onClick={() => router.push(`/admin/equipe/${user.id}`)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-admin-primary/10 flex items-center justify-center text-admin-primary font-medium text-sm">
                            {user.firstName[0]}{user.lastName[0]}
                          </div>
                          <span className="font-medium text-admin-text-primary">
                            {user.firstName} {user.lastName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-admin-text-secondary">{user.email}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="text-xs">
                          {user.role.name}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            user.isActive
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          )}
                        >
                          {user.isActive ? "Actif" : "Inactif"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-admin-text-secondary">
                        {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Jamais"}
                      </td>
                      <td className="py-3 px-4 text-right text-xs text-admin-text-secondary">
                        <span>{user._count.assignedDeals} deals</span>
                        <span className="mx-1">·</span>
                        <span>{user._count.assignedLeads} leads</span>
                        <span className="mx-1">·</span>
                        <span>{user._count.tasks} taches</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
