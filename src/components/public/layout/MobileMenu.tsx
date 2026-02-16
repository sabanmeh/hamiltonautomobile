"use client";

import { useEffect } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import LanguageSwitcher from "./LanguageSwitcher";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const navLinks = [
  { href: "/", key: "home" },
  { href: "/vehicules", key: "vehicles" },
] as const;

const serviceLinks = [
  { href: "/services/depot-vente", key: "depotVente" },
  { href: "/services/reprise", key: "reprise" },
  { href: "/services/mandat", key: "mandat" },
  { href: "/services/financement", key: "financement" },
] as const;

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const t = useTranslations("Header");

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.6)" }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Slide-in panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-sm flex flex-col"
            style={{ backgroundColor: "#0A0A0A" }}
          >
            {/* Close button */}
            <div className="flex justify-end p-6">
              <button
                onClick={onClose}
                className="p-2 transition-colors duration-200"
                style={{ color: "#A3A3A3" }}
                aria-label="Close menu"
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
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Navigation links */}
            <nav className="flex-1 flex flex-col px-8 pb-8 overflow-y-auto">
              <div className="space-y-1">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.key}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + index * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="block py-3 text-2xl font-light tracking-wide transition-colors duration-200"
                      style={{ color: "#F5F5F5" }}
                    >
                      {t(link.key)}
                    </Link>
                  </motion.div>
                ))}

                {/* Services section */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <span
                    className="block py-3 text-2xl font-light tracking-wide"
                    style={{ color: "#F5F5F5" }}
                  >
                    {t("services")}
                  </span>
                  <div className="pl-4 space-y-1">
                    {serviceLinks.map((link, index) => (
                      <motion.div
                        key={link.key}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 + index * 0.05 }}
                      >
                        <Link
                          href={link.href}
                          onClick={onClose}
                          className="block py-2 text-lg font-light tracking-wide transition-colors duration-200"
                          style={{ color: "#A3A3A3" }}
                        >
                          {t(link.key)}
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Contact */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.45 }}
                >
                  <Link
                    href="/contact"
                    onClick={onClose}
                    className="block py-3 text-2xl font-light tracking-wide transition-colors duration-200"
                    style={{ color: "#F5F5F5" }}
                  >
                    {t("contact")}
                  </Link>
                </motion.div>
              </div>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Language switcher at bottom */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="pt-8"
                style={{ borderTop: "1px solid rgba(38, 38, 38, 0.5)" }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-medium tracking-wider uppercase"
                    style={{ color: "#737373" }}
                  >
                    Langue
                  </span>
                  <LanguageSwitcher />
                </div>
              </motion.div>
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
