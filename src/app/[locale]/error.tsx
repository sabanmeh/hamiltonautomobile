"use client"

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-4xl font-light tracking-tight text-chrome-bright mb-4">
          Erreur
        </h1>
        <p className="text-text-secondary mb-8">
          Une erreur inattendue s&apos;est produite.
        </p>
        <button
          onClick={reset}
          className="inline-flex items-center px-6 py-3 rounded-lg bg-elevated border border-border text-chrome-primary hover:text-chrome-bright transition-colors"
        >
          Reessayer
        </button>
      </div>
    </div>
  )
}
