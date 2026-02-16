"use client";

import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";

interface Service {
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

export default function ServicesGrid() {
  const t = useTranslations("Home");

  const services: Service[] = [
    {
      title: t("services.consignment.title"),
      description: t("services.consignment.description"),
      href: "/services/depot-vente",
      icon: (
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#C0C0C0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 28h36" />
          <path d="M10 28l3-10h22l3 10" />
          <path d="M8 28v8h32v-8" />
          <circle cx="14" cy="32" r="2.5" />
          <circle cx="34" cy="32" r="2.5" />
          <path d="M13 18l-1-4h24l-1 4" />
        </svg>
      ),
    },
    {
      title: t("services.tradeIn.title"),
      description: t("services.tradeIn.description"),
      href: "/services/reprise",
      icon: (
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#C0C0C0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M36 18a12 12 0 0 0-21.18-7.74" />
          <polyline points="10 6 10 14 18 14" />
          <path d="M12 30a12 12 0 0 0 21.18 7.74" />
          <polyline points="38 42 38 34 30 34" />
        </svg>
      ),
    },
    {
      title: t("services.mandate.title"),
      description: t("services.mandate.description"),
      href: "/services/mandat",
      icon: (
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#C0C0C0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="20" cy="20" r="12" />
          <path d="M29 29l10 10" />
          <path d="M20 14v12" />
          <path d="M14 20h12" />
        </svg>
      ),
    },
    {
      title: t("services.financing.title"),
      description: t("services.financing.description"),
      href: "/services/financement",
      icon: (
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          stroke="#C0C0C0"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="6" y="10" width="36" height="28" rx="3" />
          <path d="M6 18h36" />
          <path d="M6 26h12" />
          <path d="M30 30h6" />
          <circle cx="33" cy="30" r="0.5" fill="#C0C0C0" />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-light tracking-tight text-[#F5F5F5]">
            {t("services.title")}
          </h2>
          <p className="text-[#A3A3A3] mt-3 text-base max-w-2xl mx-auto">
            {t("services.subtitle")}
          </p>
        </div>

        {/* Services grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {services.map((service) => (
            <motion.div key={service.href} variants={cardVariants}>
              <div className="bg-[#111111] rounded-xl p-8 border border-[#262626]/50 hover:border-[#C0C0C0]/20 transition-colors duration-300 h-full flex flex-col">
                {/* Icon */}
                <div className="mb-4">{service.icon}</div>

                {/* Title */}
                <h3 className="text-xl font-medium text-[#D4D4D4] mt-4">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-[#A3A3A3] text-sm leading-relaxed mt-2 flex-1">
                  {service.description}
                </p>

                {/* Link */}
                <Link
                  href={service.href}
                  className="inline-flex items-center gap-1 text-[#C0C0C0] text-sm hover:text-[#E8E8E8] transition-colors duration-300 mt-4"
                >
                  {t("services.learnMore")}
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
