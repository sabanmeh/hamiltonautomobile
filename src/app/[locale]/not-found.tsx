import Link from "next/link"

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-8xl font-light tracking-tight text-chrome-bright mb-4">
          404
        </h1>
        <p className="text-xl text-text-secondary mb-8">
          La page que vous recherchez n&apos;existe pas.
        </p>
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-lg bg-elevated border border-border text-chrome-primary hover:text-chrome-bright transition-colors"
        >
          Retour a l&apos;accueil
        </Link>
      </div>
    </div>
  )
}
