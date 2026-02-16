"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface MockVehicle {
  slug: string;
  brand: string;
  model: string;
  year: number;
  mileage: string;
  fuel: string;
  price: string;
  status: "Nouveau" | "En stock";
}

const mockVehicles: MockVehicle[] = [
  {
    slug: "ferrari-f8-tributo-2022",
    brand: "Ferrari",
    model: "F8 Tributo",
    year: 2022,
    mileage: "12'500 km",
    fuel: "Essence",
    price: "CHF 289'900",
    status: "Nouveau",
  },
  {
    slug: "lamborghini-huracan-evo-2021",
    brand: "Lamborghini",
    model: "Huracan EVO",
    year: 2021,
    mileage: "8'200 km",
    fuel: "Essence",
    price: "CHF 259'900",
    status: "En stock",
  },
  {
    slug: "mercedes-amg-gt-63-s-2023",
    brand: "Mercedes-AMG",
    model: "GT 63 S",
    year: 2023,
    mileage: "5'100 km",
    fuel: "Essence",
    price: "CHF 189'900",
    status: "Nouveau",
  },
  {
    slug: "porsche-911-turbo-s-2022",
    brand: "Porsche",
    model: "911 Turbo S",
    year: 2022,
    mileage: "15'800 km",
    fuel: "Essence",
    price: "CHF 239'900",
    status: "En stock",
  },
  {
    slug: "bmw-m4-competition-2023",
    brand: "BMW",
    model: "M4 Competition",
    year: 2023,
    mileage: "3'200 km",
    fuel: "Essence",
    price: "CHF 98'900",
    status: "Nouveau",
  },
  {
    slug: "audi-rs6-avant-2022",
    brand: "Audi",
    model: "RS6 Avant",
    year: 2022,
    mileage: "22'000 km",
    fuel: "Essence",
    price: "CHF 129'900",
    status: "En stock",
  },
];

export default function LatestArrivals() {
  const t = useTranslations("Home");

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading area */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-[#F5F5F5]">
              {t("latestArrivals.title")}
            </h2>
            <p className="text-[#A3A3A3] mt-2 text-base">
              {t("latestArrivals.subtitle")}
            </p>
          </div>
          <Link
            href="/vehicules"
            className="hidden sm:inline-flex items-center gap-2 text-sm text-[#C0C0C0] hover:text-[#E8E8E8] transition-colors duration-300"
          >
            {t("latestArrivals.viewAll")}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Horizontal scroll container */}
        <div className="overflow-x-auto dark-scrollbar pb-4">
          <div className="flex gap-6">
            {mockVehicles.map((vehicle) => (
              <Link
                key={vehicle.slug}
                href={`/vehicules/${vehicle.slug}`}
                className="group min-w-[340px] max-w-[340px] bg-[#111111] rounded-xl overflow-hidden border border-[#262626]/50 hover:border-[#C0C0C0]/30 transition-all duration-300 hover:scale-[1.02]"
              >
                {/* Image placeholder */}
                <div className="aspect-[4/3] bg-[#141414] relative flex items-center justify-center">
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(192,192,192,0.03) 0%, transparent 60%)",
                    }}
                  />
                  <span className="text-[#737373] text-sm tracking-wider uppercase relative z-10">
                    Photo
                  </span>
                </div>

                {/* Vehicle info */}
                <div className="p-5">
                  {/* Brand + Model */}
                  <h3 className="text-lg font-medium text-[#F5F5F5]">
                    {vehicle.brand} {vehicle.model}
                  </h3>

                  {/* Year + Mileage + Fuel */}
                  <p className="text-sm text-[#A3A3A3] mt-1.5">
                    {vehicle.year}
                    <span className="mx-2 text-[#404040]">&middot;</span>
                    {vehicle.mileage}
                    <span className="mx-2 text-[#404040]">&middot;</span>
                    {vehicle.fuel}
                  </p>

                  {/* Price + Status */}
                  <div className="flex items-center justify-between mt-4">
                    <span className="text-lg font-mono text-[#C0C0C0]">
                      {vehicle.price}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${
                        vehicle.status === "Nouveau"
                          ? "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20"
                          : "bg-[#C0C0C0]/10 text-[#C0C0C0] border border-[#C0C0C0]/20"
                      }`}
                    >
                      {vehicle.status}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile "Voir tout" link */}
        <div className="sm:hidden mt-6 text-center">
          <Link
            href="/vehicules"
            className="inline-flex items-center gap-2 text-sm text-[#C0C0C0] hover:text-[#E8E8E8] transition-colors duration-300"
          >
            {t("latestArrivals.viewAll")}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
