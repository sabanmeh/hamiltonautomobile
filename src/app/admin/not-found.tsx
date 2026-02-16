import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function AdminNotFound() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <h1 className="text-6xl font-semibold text-admin-text-primary mb-2">404</h1>
        <p className="text-admin-text-secondary mb-6">
          Page introuvable
        </p>
        <Button asChild>
          <Link href="/admin/dashboard">
            Retour au tableau de bord
          </Link>
        </Button>
      </div>
    </div>
  )
}
