"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const fadeUpVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number],
    },
  },
};

export default function HeroSection() {
  const t = useTranslations("Home");

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: "#0A0A0A" }}
    >
      {/* Subtle chrome glow background effect */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(192,192,192,0.03) 0%, transparent 70%)",
        }}
      />

      {/* Bottom gradient overlay for depth */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, transparent 60%, #0A0A0A 100%)",
        }}
      />

      {/* Content */}
      <motion.div
        className="relative z-10 text-center px-6 max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Overline / Tagline */}
        <motion.div variants={fadeUpVariants}>
          <p className="text-sm tracking-[0.3em] uppercase text-[#737373] mb-6">
            {t("hero.overline")}
          </p>
        </motion.div>

        {/* Main Headline */}
        <motion.div variants={fadeUpVariants}>
          <h1 className="text-5xl md:text-7xl lg:text-[72px] font-light tracking-[-0.02em] leading-[1.1] mb-8 bg-gradient-to-r from-[#E8E8E8] via-[#C0C0C0] to-[#8A8A8A] bg-clip-text text-transparent">
            {t("hero.title")}
          </h1>
        </motion.div>

        {/* Subtitle */}
        <motion.div variants={fadeUpVariants}>
          <p className="text-lg md:text-xl text-[#A3A3A3] font-light max-w-2xl mx-auto mb-12 leading-relaxed">
            {t("hero.subtitle")}
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
          variants={fadeUpVariants}
        >
          <Link
            href="/vehicules"
            className="border border-[#C0C0C0]/50 text-[#C0C0C0] px-8 py-3 uppercase tracking-[0.2em] text-sm hover:bg-white/5 transition-all duration-300"
          >
            {t("hero.cta")}
          </Link>
          <Link
            href="/contact"
            className="text-[#737373] hover:text-[#A3A3A3] px-8 py-3 uppercase tracking-[0.2em] text-sm transition-all duration-300"
          >
            {t("hero.ctaContact")}
          </Link>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <motion.svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#737373]"
          animate={{ y: [0, 8, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </motion.svg>
      </motion.div>
    </section>
  );
}
