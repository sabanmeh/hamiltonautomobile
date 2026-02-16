"use client";

import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { ReactNode } from "react";

interface ChromeButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "outline" | "filled";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "px-5 py-2 text-xs",
  md: "px-8 py-3 text-sm",
  lg: "px-10 py-4 text-base",
};

export default function ChromeButton({
  children,
  href,
  onClick,
  variant = "outline",
  size = "md",
  className = "",
}: ChromeButtonProps) {
  const baseClasses = `inline-flex items-center justify-center uppercase tracking-[0.2em] transition-all duration-300 ${sizeClasses[size]}`;

  const variantClasses =
    variant === "outline"
      ? "bg-transparent border border-[#C0C0C0]/50 text-[#C0C0C0] hover:bg-white/5"
      : "text-[#0A0A0A] font-medium";

  const variantStyle =
    variant === "filled"
      ? { background: "linear-gradient(135deg, #E8E8E8 0%, #C0C0C0 100%)" }
      : undefined;

  const combinedClasses = `${baseClasses} ${variantClasses} ${className}`;

  if (href) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Link href={href} className={combinedClasses} style={variantStyle}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={combinedClasses}
      style={variantStyle}
    >
      {children}
    </motion.button>
  );
}
