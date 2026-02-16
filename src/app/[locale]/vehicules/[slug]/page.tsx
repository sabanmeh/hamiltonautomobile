import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { Metadata } from "next"
import { Link } from "@/i18n/navigation"
import { getVehicleBySlug } from "@/lib/queries/vehicles"
import VehicleGallery from "@/components/public/vehicles/VehicleGallery"
import VehicleSpecs from "@/components/public/vehicles/VehicleSpecs"
import VehicleContactCTA from "@/components/public/vehicles/VehicleContactCTA"

type Props = {
  params: Promise<{ locale: string; slug: string }>
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STATUS_LABELS: Record<string, string> = {
  TRANSIT: "En transit",
  PREPARATION: "En preparation",
  STOCK: "En stock",
  RESERVED: "Reserve",
  SOLD: "Vendu",
  DELIVERED: "Livre",
}

const FUEL_LABELS: Record<string, string> = {
  PETROL: "Essence",
  DIESEL: "Diesel",
  HYBRID: "Hybride",
  PLUGIN_HYBRID: "Hybride rechargeable",
  ELECTRIC: "Electrique",
  LPG: "GPL",
  CNG: "GNV",
  HYDROGEN: "Hydrogene",
  OTHER: "Autre",
}

const TRANSMISSION_LABELS: Record<string, string> = {
  MANUAL: "Manuelle",
  AUTOMATIC: "Automatique",
  SEMI_AUTO: "Semi-automatique",
  CVT: "CVT",
}

function formatPrice(price: unknown): string {
  const n = Number(price)
  if (!n || isNaN(n)) return "Prix sur demande"
  return `CHF ${n.toLocaleString("fr-CH")}`
}

function formatMileage(km: number | null): string {
  if (!km) return "N/A"
  return `${km.toLocaleString("fr-CH")} km`
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const vehicle = await getVehicleBySlug(slug)

  if (!vehicle) {
    return { title: "Vehicule introuvable" }
  }

  const title = `${vehicle.brand} ${vehicle.model} ${vehicle.year} — Hamilton Automobile AG`
  const description = `${vehicle.brand} ${vehicle.model} ${vehicle.year}, ${formatMileage(vehicle.mileage)}, ${FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}. ${formatPrice(vehicle.sellingPrice)}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function VehicleDetailPage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const vehicle = await getVehicleBySlug(slug)

  if (!vehicle) notFound()

  const vehicleRef = `${vehicle.brand} ${vehicle.model} ${vehicle.year}`

  // Build specs array
  const specs: Array<{ label: string; value: string }> = [
    { label: "Marque", value: vehicle.brand },
    { label: "Modele", value: vehicle.model },
    { label: "Annee", value: String(vehicle.year) },
    { label: "Kilometrage", value: formatMileage(vehicle.mileage) },
    { label: "Carburant", value: FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType },
    { label: "Transmission", value: TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission },
  ]
  if (vehicle.horsePower) specs.push({ label: "Puissance", value: `${vehicle.horsePower} ch` })
  if (vehicle.engineSize) specs.push({ label: "Cylindree", value: `${vehicle.engineSize}L` })
  if (vehicle.exteriorColor) specs.push({ label: "Couleur ext.", value: vehicle.exteriorColor })
  if (vehicle.interiorColor) specs.push({ label: "Couleur int.", value: vehicle.interiorColor })
  if (vehicle.doors) specs.push({ label: "Portes", value: String(vehicle.doors) })
  if (vehicle.seats) specs.push({ label: "Places", value: String(vehicle.seats) })

  // Build gallery images
  const images = vehicle.photos.length > 0
    ? vehicle.photos.map((p) => ({ src: p.url, alt: `${vehicleRef} - ${p.id}` }))
    : Array.from({ length: 6 }, (_, i) => ({ src: "", alt: `${vehicleRef} - Photo ${i + 1}` }))

  // Options (string[] in Prisma)
  const options: string[] = vehicle.options ?? []

  const description = vehicle.description || vehicle.descriptionEn || ""

  return (
    <main className="min-h-screen bg-[#0A0A0A] pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-8 flex items-center gap-2 text-sm text-[#737373]">
          <Link href="/" className="transition-colors hover:text-[#A3A3A3]">
            Accueil
          </Link>
          <span className="text-[#404040]">/</span>
          <Link href="/vehicules" className="transition-colors hover:text-[#A3A3A3]">
            Vehicules
          </Link>
          <span className="text-[#404040]">/</span>
          <span className="text-[#A3A3A3]">
            {vehicle.brand} {vehicle.model}
          </span>
        </nav>

        {/* Gallery */}
        <VehicleGallery images={images} />

        {/* Content: Two-column layout */}
        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:gap-12">
          {/* Left column */}
          <div className="flex-1 lg:max-w-[calc(66.667%-1.5rem)]">
            <h1 className="text-3xl font-light text-[#F5F5F5] md:text-4xl">
              {vehicle.brand} {vehicle.model}
            </h1>
            <p className="mt-3 text-[#A3A3A3]">
              {vehicle.year}
              <span className="mx-2 text-[#404040]">&middot;</span>
              {formatMileage(vehicle.mileage)}
              <span className="mx-2 text-[#404040]">&middot;</span>
              {FUEL_LABELS[vehicle.fuelType] ?? vehicle.fuelType}
              <span className="mx-2 text-[#404040]">&middot;</span>
              {TRANSMISSION_LABELS[vehicle.transmission] ?? vehicle.transmission}
            </p>

            {/* Description */}
            {description && (
              <section className="mt-10">
                <h2 className="text-xl font-light text-[#D4D4D4]">Description</h2>
                <div
                  className="mb-4 mt-3 h-px w-12"
                  style={{ background: "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)" }}
                />
                <p className="mt-4 text-[#A3A3A3] leading-relaxed whitespace-pre-wrap">
                  {description}
                </p>
              </section>
            )}

            {/* Specifications */}
            <section className="mt-10">
              <h2 className="text-xl font-light text-[#D4D4D4]">Caracteristiques techniques</h2>
              <div
                className="mb-4 mt-3 h-px w-12"
                style={{ background: "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)" }}
              />
              <div className="mt-4">
                <VehicleSpecs specs={specs} />
              </div>
            </section>

            {/* Options */}
            {options.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-light text-[#D4D4D4]">Equipements et options</h2>
                <div
                  className="mb-4 mt-3 h-px w-12"
                  style={{ background: "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)" }}
                />
                <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-2.5 sm:grid-cols-2">
                  {options.map((option: string, index: number) => (
                    <li
                      key={index}
                      className="flex items-center gap-2.5 text-sm text-[#A3A3A3]"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="flex-shrink-0 text-[#C0C0C0]"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {option}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {/* Right column - Sticky sidebar */}
          <div className="w-full lg:w-[33.333%]">
            <VehicleContactCTA
              status={STATUS_LABELS[vehicle.status] ?? vehicle.status}
              price={formatPrice(vehicle.sellingPrice)}
              vehicleRef={vehicleRef}
            />
          </div>
        </div>
      </div>

      {/* Schema.org JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Car",
            name: vehicleRef,
            brand: { "@type": "Brand", name: vehicle.brand },
            model: vehicle.model,
            vehicleModelDate: String(vehicle.year),
            mileageFromOdometer: vehicle.mileage
              ? {
                  "@type": "QuantitativeValue",
                  value: vehicle.mileage,
                  unitCode: "KMT",
                }
              : undefined,
            fuelType: vehicle.fuelType,
            vehicleTransmission: vehicle.transmission,
            offers: {
              "@type": "Offer",
              price: Number(vehicle.sellingPrice) || undefined,
              priceCurrency: "CHF",
              availability:
                vehicle.status === "SOLD"
                  ? "https://schema.org/SoldOut"
                  : "https://schema.org/InStock",
            },
          }),
        }}
      />
    </main>
  )
}
