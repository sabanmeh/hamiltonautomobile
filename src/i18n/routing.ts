import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "de", "en", "it", "pt"],
  defaultLocale: "fr",
});
