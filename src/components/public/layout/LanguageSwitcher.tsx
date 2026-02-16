"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { LOCALES } from "@/lib/constants";

export default function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLocaleChange(newLocale: string) {
    router.replace(pathname, { locale: newLocale });
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wider uppercase border rounded transition-colors duration-200"
        style={{
          color: "#A3A3A3",
          borderColor: "rgba(38, 38, 38, 0.8)",
        }}
        aria-label="Select language"
        aria-expanded={isOpen}
      >
        <span>{locale.toUpperCase()}</span>
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          fill="none"
          className="transition-transform duration-200"
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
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
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 mt-2 min-w-[60px] rounded overflow-hidden z-50"
            style={{
              backgroundColor: "#111111",
              border: "1px solid rgba(38, 38, 38, 0.8)",
            }}
          >
            {LOCALES.map((loc) => (
              <button
                key={loc}
                onClick={() => handleLocaleChange(loc)}
                className="block w-full px-3 py-2 text-xs font-medium tracking-wider uppercase text-left transition-colors duration-150"
                style={{
                  color: loc === locale ? "#C0C0C0" : "#A3A3A3",
                  backgroundColor:
                    loc === locale ? "rgba(192, 192, 192, 0.08)" : "transparent",
                }}
                onMouseEnter={(e) => {
                  if (loc !== locale) {
                    e.currentTarget.style.backgroundColor =
                      "rgba(255, 255, 255, 0.05)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (loc !== locale) {
                    e.currentTarget.style.backgroundColor = "transparent";
                  }
                }}
              >
                {loc.toUpperCase()}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
