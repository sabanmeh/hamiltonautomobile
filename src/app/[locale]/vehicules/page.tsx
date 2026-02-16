import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import VehicleCard from "@/components/public/vehicles/VehicleCard";
import CatalogFilters from "@/components/public/vehicles/CatalogFilters";
import CatalogSort from "@/components/public/vehicles/CatalogSort";

type Props = {
  params: Promise<{ locale: string }>;
};

const mockVehicles = [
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
  {
    slug: "range-rover-sport-svr-2023",
    brand: "Land Rover",
    model: "Range Rover Sport SVR",
    year: 2023,
    mileage: "7'800 km",
    fuel: "Essence",
    price: "CHF 159'900",
    status: "Reserve",
  },
  {
    slug: "bentley-continental-gt-2021",
    brand: "Bentley",
    model: "Continental GT",
    year: 2021,
    mileage: "18'400 km",
    fuel: "Essence",
    price: "CHF 219'900",
    status: "En stock",
  },
  {
    slug: "porsche-cayenne-turbo-gt-2023",
    brand: "Porsche",
    model: "Cayenne Turbo GT",
    year: 2023,
    mileage: "4'500 km",
    fuel: "Essence",
    price: "CHF 199'900",
    status: "Nouveau",
  },
  {
    slug: "ferrari-roma-2022",
    brand: "Ferrari",
    model: "Roma",
    year: 2022,
    mileage: "9'300 km",
    fuel: "Essence",
    price: "CHF 249'900",
    status: "Vendu",
  },
  {
    slug: "mclaren-720s-2021",
    brand: "McLaren",
    model: "720S",
    year: 2021,
    mileage: "11'200 km",
    fuel: "Essence",
    price: "CHF 269'900",
    status: "En stock",
  },
  {
    slug: "mercedes-amg-g63-2023",
    brand: "Mercedes-AMG",
    model: "G63",
    year: 2023,
    mileage: "2'800 km",
    fuel: "Essence",
    price: "CHF 229'900",
    status: "Nouveau",
  },
];

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.vehicles" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function VehiculesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "Vehicles.catalog" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  return (
    <main className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        {/* Page header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl font-light tracking-tight text-[#F5F5F5]">
            {t("title")}
          </h1>
          <p className="text-[#A3A3A3] mt-2 text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters sidebar */}
          <Suspense
            fallback={
              <aside className="hidden lg:block w-[280px] shrink-0">
                <div className="bg-[#111111] rounded-xl border border-[#262626]/50 p-5 animate-pulse">
                  <div className="h-4 bg-[#262626] rounded w-24 mb-4" />
                  <div className="space-y-3">
                    <div className="h-8 bg-[#262626] rounded" />
                    <div className="h-8 bg-[#262626] rounded" />
                    <div className="h-8 bg-[#262626] rounded" />
                  </div>
                </div>
              </aside>
            }
          >
            <CatalogFilters />
          </Suspense>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Top bar: count + sort */}
            <div className="flex items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-4">
                {/* Mobile filter button is rendered inside CatalogFilters */}
                <p className="text-sm text-[#737373]">
                  <span className="text-[#C0C0C0] font-mono">
                    {mockVehicles.length}
                  </span>{" "}
                  {tCommon("results")}
                </p>
              </div>
              <Suspense
                fallback={
                  <div className="h-8 w-40 bg-[#111111] rounded-lg animate-pulse" />
                }
              >
                <CatalogSort />
              </Suspense>
            </div>

            {/* Vehicle grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {mockVehicles.map((vehicle) => (
                <VehicleCard key={vehicle.slug} vehicle={vehicle} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
