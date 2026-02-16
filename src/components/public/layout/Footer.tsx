import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Footer() {
  const t = useTranslations();

  const navLinks = [
    { href: "/" as const, label: t("Header.home") },
    { href: "/vehicles" as const, label: t("Header.vehicles") },
    { href: "/services" as const, label: t("Header.services") },
    { href: "/contact" as const, label: t("Header.contact") },
  ];

  const serviceLinks = [
    { href: "/services/depot-vente" as const, label: t("Header.depotVente") },
    { href: "/services/reprise" as const, label: t("Header.reprise") },
    { href: "/services/mandat" as const, label: t("Header.mandat") },
    { href: "/services/financement" as const, label: t("Header.financement") },
  ];

  return (
    <footer className="bg-[#0A0A0A]">
      {/* Chrome gradient top border */}
      <div
        className="h-px w-full"
        style={{
          background: "linear-gradient(90deg, #E8E8E8 0%, #C0C0C0 50%, #8A8A8A 100%)",
        }}
      />

      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand & Address */}
          <div className="space-y-6">
            <div>
              <Link href="/" className="inline-block">
                <span className="text-xl font-semibold tracking-[0.15em] text-[#D4D4D4]">
                  HAMILTON
                </span>
                <span className="ml-2 text-xs font-light tracking-[0.2em] uppercase text-[#A3A3A3]">
                  Automobile
                </span>
              </Link>
            </div>
            <p className="text-sm leading-relaxed text-[#A3A3A3]">
              {t("Home.hero.subtitle").substring(0, t("Home.hero.subtitle").indexOf(".") + 1)}
            </p>
            <div className="text-sm text-[#A3A3A3]">
              <p>Hamilton Automobile AG</p>
              <p>Rennaz, Suisse</p>
            </div>
          </div>

          {/* Column 2: Navigation */}
          <div>
            <h3 className="mb-6 text-sm font-medium uppercase tracking-[0.15em] text-[#D4D4D4]">
              {t("Footer.navigation")}
            </h3>
            <ul className="space-y-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#A3A3A3] transition-colors duration-300 hover:text-[#C0C0C0]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Services */}
          <div>
            <h3 className="mb-6 text-sm font-medium uppercase tracking-[0.15em] text-[#D4D4D4]">
              {t("Footer.services")}
            </h3>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[#A3A3A3] transition-colors duration-300 hover:text-[#C0C0C0]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="mb-6 text-sm font-medium uppercase tracking-[0.15em] text-[#D4D4D4]">
              {t("Footer.contact")}
            </h3>
            <div className="space-y-4">
              {/* Phone */}
              <div className="flex items-start gap-3">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C0C0C0]"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                  />
                </svg>
                <div>
                  <a
                    href="tel:+41244711500"
                    className="text-sm text-[#A3A3A3] transition-colors duration-300 hover:text-[#C0C0C0]"
                  >
                    +41 24 471 15 00
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C0C0C0]"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                  />
                </svg>
                <div>
                  <a
                    href="mailto:info@hamilton-automobile.ch"
                    className="text-sm text-[#A3A3A3] transition-colors duration-300 hover:text-[#C0C0C0]"
                  >
                    info@hamilton-automobile.ch
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-3">
                <svg
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C0C0C0]"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="space-y-1">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#D4D4D4]">
                    {t("Footer.hours")}
                  </p>
                  <p className="text-sm text-[#A3A3A3]">{t("Footer.mondayFriday")}</p>
                  <p className="text-sm text-[#A3A3A3]">{t("Footer.saturday")}</p>
                  <p className="text-sm text-[#A3A3A3]">{t("Footer.sunday")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-[#262626]">
        <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
          <p className="text-center text-xs text-[#737373]">
            {t("Footer.copyright")} — {t("Footer.poweredBy")}
          </p>
        </div>
      </div>
    </footer>
  );
}
