"use client"

import { Button } from "@/components/ui/button"

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <h1 className="text-4xl font-semibold text-admin-text-primary mb-2">Erreur</h1>
        <p className="text-admin-text-secondary mb-6 max-w-md">
          {error.message || "Une erreur inattendue s'est produite."}
        </p>
        <Button onClick={reset}>
          Reessayer
        </Button>
      </div>
    </div>
  )
}
