"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { VEHICLE_BRANDS } from "@/lib/constants";

const CATEGORIES = [
  { key: "sport", label: "Sport" },
  { key: "prestige", label: "Prestige" },
  { key: "suv", label: "SUV" },
  { key: "berline", label: "Berline" },
  { key: "classique", label: "Classique" },
  { key: "utilitaire", label: "Utilitaire" },
];

const FUEL_TYPES = [
  { key: "essence", label: "Essence" },
  { key: "diesel", label: "Diesel" },
  { key: "hybride", label: "Hybride" },
  { key: "electrique", label: "Electrique" },
];

const TRANSMISSIONS = [
  { key: "automatique", label: "Automatique" },
  { key: "manuelle", label: "Manuelle" },
];

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#262626] pb-5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full py-2 group"
      >
        <span className="text-sm font-medium uppercase tracking-wider text-[#A3A3A3] group-hover:text-[#C0C0C0] transition-colors">
          {title}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`text-[#737373] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {isOpen && <div className="mt-3">{children}</div>}
    </div>
  );
}

function FiltersContent({ onClose }: { onClose?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("Vehicles");
  const tCommon = useTranslations("Common");
  const [, startTransition] = useTransition();
  const [brandSearch, setBrandSearch] = useState("");

  const createQueryString = useCallback(
    (params: Record<string, string | null>) => {
      const current = new URLSearchParams(searchParams.toString());
      Object.entries(params).forEach(([key, value]) => {
        if (value === null || value === "") {
          current.delete(key);
        } else {
          current.set(key, value);
        }
      });
      return current.toString();
    },
    [searchParams]
  );

  const updateFilter = useCallback(
    (params: Record<string, string | null>) => {
      startTransition(() => {
        const qs = createQueryString(params);
        router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
      });
    },
    [createQueryString, pathname, router, startTransition]
  );

  const toggleArrayParam = useCallback(
    (key: string, value: string) => {
      const current = searchParams.get(key);
      const values = current ? current.split(",") : [];
      const newValues = values.includes(value)
        ? values.filter((v) => v !== value)
        : [...values, value];
      updateFilter({ [key]: newValues.length > 0 ? newValues.join(",") : null });
    },
    [searchParams, updateFilter]
  );

  const resetFilters = useCallback(() => {
    startTransition(() => {
      router.push(pathname, { scroll: false });
    });
    if (onClose) onClose();
  }, [pathname, router, startTransition, onClose]);

  const activeCategory = searchParams.get("category");
  const activeBrands = searchParams.get("brand")?.split(",") || [];
  const activeFuels = searchParams.get("fuel")?.split(",") || [];
  const activeTransmissions = searchParams.get("transmission")?.split(",") || [];
  const priceMin = searchParams.get("price_min") || "";
  const priceMax = searchParams.get("price_max") || "";
  const yearMin = searchParams.get("year_min") || "";
  const yearMax = searchParams.get("year_max") || "";
  const mileageMin = searchParams.get("mileage_min") || "";
  const mileageMax = searchParams.get("mileage_max") || "";

  const filteredBrands = VEHICLE_BRANDS.filter((brand) =>
    brand.toLowerCase().includes(brandSearch.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Category pills */}
      <FilterSection title={t("filters.category")}>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() =>
                updateFilter({
                  category: activeCategory === cat.key ? null : cat.key,
                })
              }
              className={`px-3 py-1.5 text-xs rounded-full border transition-all duration-200 ${
                activeCategory === cat.key
                  ? "bg-[#C0C0C0]/10 border-[#C0C0C0]/50 text-[#C0C0C0]"
                  : "border-[#262626] text-[#737373] hover:border-[#404040] hover:text-[#A3A3A3]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Brand filter */}
      <FilterSection title={t("filters.brand")}>
        <div className="space-y-2">
          <input
            type="text"
            placeholder={tCommon("search") + "..."}
            value={brandSearch}
            onChange={(e) => setBrandSearch(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
          />
          <div className="max-h-48 overflow-y-auto dark-scrollbar space-y-1 pr-1">
            {filteredBrands.map((brand) => (
              <label
                key={brand}
                className="flex items-center gap-2.5 py-1 px-1 rounded hover:bg-[#1A1A1A] cursor-pointer group transition-colors"
              >
                <input
                  type="checkbox"
                  checked={activeBrands.includes(brand)}
                  onChange={() => toggleArrayParam("brand", brand)}
                  className="w-3.5 h-3.5 rounded border-[#404040] bg-[#141414] text-[#C0C0C0] focus:ring-[#C0C0C0]/30 focus:ring-offset-0 accent-[#C0C0C0]"
                />
                <span className="text-sm text-[#A3A3A3] group-hover:text-[#F5F5F5] transition-colors">
                  {brand}
                </span>
              </label>
            ))}
          </div>
        </div>
      </FilterSection>

      {/* Price range */}
      <FilterSection title={t("filters.price")}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#737373]">
              CHF
            </span>
            <input
              type="text"
              placeholder={t("filters.priceFrom")}
              value={priceMin}
              onChange={(e) => updateFilter({ price_min: e.target.value || null })}
              className="w-full pl-10 pr-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
            />
          </div>
          <span className="text-[#737373] text-xs">-</span>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#737373]">
              CHF
            </span>
            <input
              type="text"
              placeholder={t("filters.priceTo")}
              value={priceMax}
              onChange={(e) => updateFilter({ price_max: e.target.value || null })}
              className="w-full pl-10 pr-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
            />
          </div>
        </div>
      </FilterSection>

      {/* Year range */}
      <FilterSection title={t("filters.year")}>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder={t("filters.yearFrom")}
            value={yearMin}
            onChange={(e) => updateFilter({ year_min: e.target.value || null })}
            className="flex-1 px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
          />
          <span className="text-[#737373] text-xs">-</span>
          <input
            type="text"
            placeholder={t("filters.yearTo")}
            value={yearMax}
            onChange={(e) => updateFilter({ year_max: e.target.value || null })}
            className="flex-1 px-3 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
          />
        </div>
      </FilterSection>

      {/* Mileage range */}
      <FilterSection title={t("filters.mileage")}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={t("filters.mileageFrom")}
              value={mileageMin}
              onChange={(e) =>
                updateFilter({ mileage_min: e.target.value || null })
              }
              className="w-full px-3 pr-9 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#737373]">
              km
            </span>
          </div>
          <span className="text-[#737373] text-xs">-</span>
          <div className="relative flex-1">
            <input
              type="text"
              placeholder={t("filters.mileageTo")}
              value={mileageMax}
              onChange={(e) =>
                updateFilter({ mileage_max: e.target.value || null })
              }
              className="w-full px-3 pr-9 py-2 text-sm bg-[#141414] border border-[#262626] rounded-lg text-[#F5F5F5] placeholder-[#737373] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#737373]">
              km
            </span>
          </div>
        </div>
      </FilterSection>

      {/* Fuel type */}
      <FilterSection title={t("filters.fuel")}>
        <div className="space-y-1">
          {FUEL_TYPES.map((fuel) => (
            <label
              key={fuel.key}
              className="flex items-center gap-2.5 py-1.5 px-1 rounded hover:bg-[#1A1A1A] cursor-pointer group transition-colors"
            >
              <input
                type="checkbox"
                checked={activeFuels.includes(fuel.key)}
                onChange={() => toggleArrayParam("fuel", fuel.key)}
                className="w-3.5 h-3.5 rounded border-[#404040] bg-[#141414] text-[#C0C0C0] focus:ring-[#C0C0C0]/30 focus:ring-offset-0 accent-[#C0C0C0]"
              />
              <span className="text-sm text-[#A3A3A3] group-hover:text-[#F5F5F5] transition-colors">
                {fuel.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Transmission */}
      <FilterSection title={t("filters.transmission")}>
        <div className="space-y-1">
          {TRANSMISSIONS.map((trans) => (
            <label
              key={trans.key}
              className="flex items-center gap-2.5 py-1.5 px-1 rounded hover:bg-[#1A1A1A] cursor-pointer group transition-colors"
            >
              <input
                type="checkbox"
                checked={activeTransmissions.includes(trans.key)}
                onChange={() => toggleArrayParam("transmission", trans.key)}
                className="w-3.5 h-3.5 rounded border-[#404040] bg-[#141414] text-[#C0C0C0] focus:ring-[#C0C0C0]/30 focus:ring-offset-0 accent-[#C0C0C0]"
              />
              <span className="text-sm text-[#A3A3A3] group-hover:text-[#F5F5F5] transition-colors">
                {trans.label}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Reset button */}
      <button
        onClick={resetFilters}
        className="w-full py-2.5 text-sm text-[#A3A3A3] hover:text-[#F5F5F5] border border-[#262626] hover:border-[#404040] rounded-lg transition-all duration-200"
      >
        {tCommon("resetFilters")}
      </button>
    </div>
  );
}

export default function CatalogFilters() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const tCommon = useTranslations("Common");

  return (
    <>
      {/* Mobile filter button */}
      <div className="lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-[#262626] rounded-lg text-[#A3A3A3] hover:text-[#C0C0C0] hover:border-[#404040] transition-all duration-200"
        >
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
            <line x1="4" x2="20" y1="21" y2="21" />
            <line x1="4" x2="20" y1="14" y2="14" />
            <line x1="4" x2="20" y1="7" y2="7" />
            <line x1="8" x2="8" y1="4" y2="10" />
            <line x1="16" x2="16" y1="11" y2="17" />
            <line x1="12" x2="12" y1="18" y2="24" />
          </svg>
          {tCommon("filters")}
        </button>
      </div>

      {/* Mobile slide-over panel */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          {/* Panel */}
          <div className="absolute inset-y-0 left-0 w-[320px] max-w-[85vw] bg-[#111111] border-r border-[#262626] overflow-y-auto dark-scrollbar">
            <div className="p-5">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-medium text-[#F5F5F5]">
                  {tCommon("filters")}
                </h2>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1 text-[#737373] hover:text-[#F5F5F5] transition-colors"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
              <FiltersContent onClose={() => setMobileOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-[280px] shrink-0">
        <div className="sticky top-6 bg-[#111111] rounded-xl border border-[#262626]/50 p-5">
          <FiltersContent />
        </div>
      </aside>
    </>
  );
}
