"use client";

import { useCallback, useTransition } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

const SORT_OPTIONS = [
  { value: "date", labelKey: "newest" },
  { value: "price_asc", labelKey: "priceAsc" },
  { value: "price_desc", labelKey: "priceDesc" },
  { value: "mileage", labelKey: "mileageAsc" },
] as const;

export default function CatalogSort() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("Vehicles.sort");
  const tCommon = useTranslations("Common");
  const [, startTransition] = useTransition();

  const currentSort = searchParams.get("sort") || "date";

  const handleSortChange = useCallback(
    (value: string) => {
      startTransition(() => {
        const current = new URLSearchParams(searchParams.toString());
        if (value === "date") {
          current.delete("sort");
        } else {
          current.set("sort", value);
        }
        const qs = current.toString();
        router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
      });
    },
    [pathname, router, searchParams, startTransition]
  );

  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="catalog-sort"
        className="text-sm text-[#737373] whitespace-nowrap"
      >
        {tCommon("sortBy")} :
      </label>
      <select
        id="catalog-sort"
        value={currentSort}
        onChange={(e) => handleSortChange(e.target.value)}
        className="appearance-none bg-[#111111] border border-[#262626] rounded-lg px-3 py-1.5 pr-8 text-sm text-[#C0C0C0] focus:outline-none focus:border-[#C0C0C0]/40 transition-colors cursor-pointer"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23737373' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 8px center",
        }}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>
    </div>
  );
}
