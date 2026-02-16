"use client";

import { useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import LanguageSwitcher from "./LanguageSwitcher";
import MobileMenu from "./MobileMenu";

// Pages where the header starts transparent (hero pages)
const HERO_PAGES = ["/"];

// Scroll threshold for transparent-to-solid transition on hero pages
const SOLID_THRESHOLD = 100;

interface NavLink {
  href: string;
  key: string;
}

const mainNavLinks: NavLink[] = [
  { href: "/", key: "home" },
  { href: "/vehicules", key: "vehicles" },
];

const serviceLinks: NavLink[] = [
  { href: "/services/depot-vente", key: "depotVente" },
  { href: "/services/reprise", key: "reprise" },
  { href: "/services/mandat", key: "mandat" },
  { href: "/services/financement", key: "financement" },
];

export default function Header() {
  const t = useTranslations("Header");
  const pathname = usePathname();
  const { scrollDirection, scrollY } = useScrollDirection();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);

  const isHeroPage = HERO_PAGES.includes(pathname);
  const isScrolled = scrollY > SOLID_THRESHOLD;
  const isTransparent = isHeroPage && !isScrolled;
  const isHidden = scrollDirection === "down" && scrollY > SOLID_THRESHOLD;

  function isActiveLink(href: string): boolean {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  }

  function isServicesActive(): boolean {
    return pathname.startsWith("/services");
  }

  return (
    <>
      <header
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          height: "80px",
          transform: isHidden ? "translateY(-100%)" : "translateY(0)",
          transition: "transform 0.3s ease, background-color 0.3s ease, border-color 0.3s ease",
          backgroundColor: isTransparent
            ? "transparent"
            : "rgba(10, 10, 10, 0.8)",
          backdropFilter: isTransparent ? "none" : "blur(12px)",
          WebkitBackdropFilter: isTransparent ? "none" : "blur(12px)",
          borderBottom: isTransparent
            ? "1px solid transparent"
            : "1px solid rgba(38, 38, 38, 0.5)",
        }}
      >
        <div className="mx-auto h-full flex items-center justify-between px-6 lg:px-10 max-w-[1440px]">
          {/* Logo */}
          <Link
            href="/"
            className="flex-shrink-0 transition-opacity duration-200 hover:opacity-80"
          >
            <span
              className="text-sm md:text-base font-light tracking-[0.25em] uppercase"
              style={{ color: "#F5F5F5" }}
            >
              Hamilton Automobile
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {/* Accueil */}
            {mainNavLinks.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                className="relative py-2 text-sm font-light tracking-wide transition-colors duration-200"
                style={{
                  color: isActiveLink(link.href) ? "#C0C0C0" : "#A3A3A3",
                }}
              >
                {t(link.key)}
                {isActiveLink(link.href) && (
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1px]"
                    style={{ backgroundColor: "#C0C0C0" }}
                  />
                )}
              </Link>
            ))}

            {/* Services dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setIsServicesOpen(true)}
              onMouseLeave={() => setIsServicesOpen(false)}
            >
              <button
                className="relative py-2 text-sm font-light tracking-wide transition-colors duration-200 flex items-center gap-1"
                style={{
                  color: isServicesActive() ? "#C0C0C0" : "#A3A3A3",
                }}
              >
                {t("services")}
                <svg
                  width="10"
                  height="6"
                  viewBox="0 0 10 6"
                  fill="none"
                  className="transition-transform duration-200"
                  style={{
                    transform: isServicesOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                >
                  <path
                    d="M1 1L5 5L9 1"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {isServicesActive() && (
                  <span
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1px]"
                    style={{ backgroundColor: "#C0C0C0" }}
                  />
                )}
              </button>

              <AnimatePresence>
                {isServicesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-3"
                  >
                    <div
                      className="min-w-[220px] rounded-md overflow-hidden py-1"
                      style={{
                        backgroundColor: "#111111",
                        border: "1px solid rgba(38, 38, 38, 0.8)",
                        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4)",
                      }}
                    >
                      {serviceLinks.map((link) => (
                        <Link
                          key={link.key}
                          href={link.href}
                          className="block px-4 py-2.5 text-sm font-light tracking-wide transition-colors duration-150"
                          style={{
                            color: isActiveLink(link.href)
                              ? "#C0C0C0"
                              : "#A3A3A3",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              "rgba(255, 255, 255, 0.05)";
                            e.currentTarget.style.color = "#F5F5F5";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "transparent";
                            e.currentTarget.style.color = isActiveLink(link.href)
                              ? "#C0C0C0"
                              : "#A3A3A3";
                          }}
                        >
                          {t(link.key)}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Contact */}
            <Link
              href="/contact"
              className="relative py-2 text-sm font-light tracking-wide transition-colors duration-200"
              style={{
                color: isActiveLink("/contact") ? "#C0C0C0" : "#A3A3A3",
              }}
            >
              {t("contact")}
              {isActiveLink("/contact") && (
                <span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1px]"
                  style={{ backgroundColor: "#C0C0C0" }}
                />
              )}
            </Link>
          </nav>

          {/* Right side: Language switcher + Mobile menu button */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:block">
              <LanguageSwitcher />
            </div>

            {/* Mobile hamburger button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 transition-colors duration-200"
              style={{ color: "#F5F5F5" }}
              aria-label="Open menu"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}
