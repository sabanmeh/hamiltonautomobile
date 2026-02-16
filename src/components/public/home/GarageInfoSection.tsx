"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";

const fadeInLeft = {
  hidden: {
    opacity: 0,
    x: -40,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

const fadeInRight = {
  hidden: {
    opacity: 0,
    x: 40,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.7,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

export default function GarageInfoSection() {
  const t = useTranslations();

  return (
    <section className="py-24 bg-[#0D0D0D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16">
          {/* Left column: Garage info */}
          <motion.div
            variants={fadeInLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <h2 className="text-3xl md:text-4xl font-light tracking-tight text-[#F5F5F5] mb-10">
              Hamilton Automobile AG
            </h2>

            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C0C0C0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                    <circle cx="12" cy="9" r="2.5" />
                  </svg>
                </div>
                <div>
                  <p className="text-[#D4D4D4] text-sm font-medium mb-1">
                    {t("Contact.info.address")}
                  </p>
                  <p className="text-[#A3A3A3] text-sm leading-relaxed">
                    Route Cantonale 1
                    <br />
                    1847 Rennaz, Suisse
                  </p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C0C0C0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <div>
                  <p className="text-[#D4D4D4] text-sm font-medium mb-1">
                    {t("Contact.info.phone")}
                  </p>
                  <a
                    href="tel:+41219604060"
                    className="text-[#A3A3A3] text-sm hover:text-[#E8E8E8] transition-colors duration-300"
                  >
                    +41 21 960 40 60
                  </a>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C0C0C0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-[#D4D4D4] text-sm font-medium mb-1">
                    {t("Contact.info.email")}
                  </p>
                  <a
                    href="mailto:info@hamilton-automobile.ch"
                    className="text-[#A3A3A3] text-sm hover:text-[#E8E8E8] transition-colors duration-300"
                  >
                    info@hamilton-automobile.ch
                  </a>
                </div>
              </div>

              {/* Opening hours */}
              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex-shrink-0">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C0C0C0"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div>
                  <p className="text-[#D4D4D4] text-sm font-medium mb-1">
                    {t("Contact.info.hours")}
                  </p>
                  <div className="space-y-1 text-sm">
                    <p className="text-[#A3A3A3]">
                      {t("Footer.mondayFriday")}
                    </p>
                    <p className="text-[#A3A3A3]">
                      {t("Footer.saturday")}
                    </p>
                    <p className="text-[#737373]">
                      {t("Footer.sunday")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right column: Google Maps placeholder */}
          <motion.div
            variants={fadeInRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="flex items-center"
          >
            <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#262626] bg-[#141414] flex items-center justify-center relative">
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(192,192,192,0.02) 0%, transparent 60%)",
                }}
              />
              <div className="relative z-10 text-center">
                {/* Map pin icon */}
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#737373"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mx-auto mb-3"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                <span className="text-[#737373] text-sm tracking-wider">
                  Google Maps
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
