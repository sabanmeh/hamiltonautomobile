"use client";

import { useState, FormEvent } from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";

type FormStatus = "idle" | "loading" | "success" | "error";

export default function ContactForm() {
  const t = useTranslations("Contact");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    vehicleReference: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    try {
      // Simulate server action delay — real implementation will come later
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-xl border border-[#262626] bg-[#111111] p-6 md:p-8">
        <div className="flex flex-col items-center justify-center py-12 text-center">
          {/* Green checkmark */}
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#22C55E]/30 bg-[#22C55E]/10">
            <svg
              className="h-8 w-8 text-[#22C55E]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="text-lg font-light text-[#D4D4D4]">
            {t("form.successTitle")}
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A3A3A3]">
            {t("form.success")}
          </p>
        </div>
      </div>
    );
  }

  const inputClasses =
    "w-full rounded-lg border border-[#262626] bg-[#141414] px-4 py-3 text-[#F5F5F5] placeholder-[#737373] transition-colors focus:border-[#C0C0C0] focus:outline-none";

  return (
    <div className="rounded-xl border border-[#262626] bg-[#111111] p-6 md:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name + Email */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm text-[#A3A3A3]"
            >
              {t("form.name")} <span className="text-[#C0C0C0]">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Jean Dupont"
              className={inputClasses}
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm text-[#A3A3A3]"
            >
              {t("form.email")} <span className="text-[#C0C0C0]">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="jean@exemple.ch"
              className={inputClasses}
            />
          </div>
        </div>

        {/* Phone + Subject */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm text-[#A3A3A3]"
            >
              {t("form.phone")}
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+41 XX XXX XX XX"
              className={inputClasses}
            />
          </div>
          <div>
            <label
              htmlFor="subject"
              className="mb-2 block text-sm text-[#A3A3A3]"
            >
              {t("form.subject")}
            </label>
            <div className="relative">
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={`${inputClasses} appearance-none pr-10`}
              >
                <option value="">{t("form.subjectPlaceholder")}</option>
                <option value="information">
                  {t("form.subjectOptions.information")}
                </option>
                <option value="essai">{t("form.subjectOptions.testDrive")}</option>
                <option value="depot-vente">{t("form.subjectOptions.consignment")}</option>
                <option value="reprise">{t("form.subjectOptions.tradeIn")}</option>
                <option value="mandat">{t("form.subjectOptions.mandate")}</option>
                <option value="financement">{t("form.subjectOptions.financing")}</option>
                <option value="autre">{t("form.subjectOptions.other")}</option>
              </select>
              {/* Custom dropdown arrow */}
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <svg
                  className="h-4 w-4 text-[#737373]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Vehicle Reference — full width */}
        <div>
          <label
            htmlFor="vehicleReference"
            className="mb-2 block text-sm text-[#A3A3A3]"
          >
            {t("form.vehicleReference")}
          </label>
          <input
            type="text"
            id="vehicleReference"
            name="vehicleReference"
            value={formData.vehicleReference}
            onChange={handleChange}
            placeholder="ex: Ferrari F8 Tributo 2022"
            className={inputClasses}
          />
        </div>

        {/* Message — full width */}
        <div>
          <label
            htmlFor="message"
            className="mb-2 block text-sm text-[#A3A3A3]"
          >
            {t("form.message")} <span className="text-[#C0C0C0]">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={5}
            value={formData.message}
            onChange={handleChange}
            placeholder="Decrivez votre demande..."
            className={`${inputClasses} resize-none`}
          />
        </div>

        {/* Error message */}
        {status === "error" && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3">
            <p className="text-sm text-red-400">
              {t("form.error")}
            </p>
          </div>
        )}

        {/* Submit button */}
        <div className="pt-2">
          <motion.button
            type="submit"
            disabled={status === "loading"}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex items-center justify-center border border-[#C0C0C0]/50 bg-transparent px-10 py-4 text-base uppercase tracking-[0.2em] text-[#C0C0C0] transition-all duration-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading" ? (
              <span className="flex items-center gap-2">
                <svg
                  className="h-4 w-4 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                {t("form.sending")}
              </span>
            ) : (
              t("form.submit")
            )}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
