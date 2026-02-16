import { setRequestLocale } from "next-intl/server";
import { getTranslations } from "next-intl/server";
import AnimatedSection from "@/components/public/shared/AnimatedSection";
import ContactForm from "@/components/public/contact/ContactForm";
import GoogleMapEmbed from "@/components/public/contact/GoogleMapEmbed";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.contact" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "Contact" });
  const tFooter = await getTranslations({ locale, namespace: "Footer" });

  return (
    <main>
      {/* Hero Banner */}
      <section className="bg-[#0D0D0D] py-32 pt-40">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <AnimatedSection>
            <p className="text-xs uppercase tracking-[0.3em] text-[#737373]">
              Hamilton Automobile AG
            </p>
            <h1 className="mt-6 bg-gradient-to-r from-[#E8E8E8] via-[#C0C0C0] to-[#8A8A8A] bg-clip-text text-4xl font-light text-transparent md:text-5xl">
              {t("title")}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-[#A3A3A3]">
              {t("subtitle")}
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Main Content: Form + Info */}
      <section className="bg-[#0A0A0A] py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-5">
          {/* Left column: Contact Form (3/5) */}
          <AnimatedSection className="lg:col-span-3" direction="left">
            <ContactForm />
          </AnimatedSection>

          {/* Right column: Contact Info (2/5) */}
          <AnimatedSection
            className="lg:col-span-2"
            direction="right"
            delay={0.2}
          >
            <div className="rounded-xl border border-[#262626] bg-[#111111] p-6 md:p-8">
              <h2 className="text-xl font-light text-[#D4D4D4]">
                {t("info.title")}
              </h2>
              <div
                className="mt-4 h-px w-12"
                style={{
                  background:
                    "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)",
                }}
              />

              <div className="mt-8 space-y-6">
                {/* Address */}
                <div className="flex items-start gap-4">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#C0C0C0]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-[#D4D4D4]">
                      {t("info.address")}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#A3A3A3]">
                      Hamilton Automobile AG
                      <br />
                      Route Cantonale 1
                      <br />
                      1847 Rennaz, Suisse
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start gap-4">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#C0C0C0]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-[#D4D4D4]">
                      {t("info.phone")}
                    </p>
                    <a
                      href="tel:+41219604060"
                      className="mt-1 block text-sm text-[#A3A3A3] transition-colors hover:text-[#C0C0C0]"
                    >
                      +41 21 960 40 60
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-4">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#C0C0C0]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-[#D4D4D4]">{t("info.email")}</p>
                    <a
                      href="mailto:info@hamilton-automobile.ch"
                      className="mt-1 block text-sm text-[#A3A3A3] transition-colors hover:text-[#C0C0C0]"
                    >
                      info@hamilton-automobile.ch
                    </a>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-4">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#C0C0C0]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-[#D4D4D4]">
                      {t("info.hours")}
                    </p>
                    <div className="mt-1 space-y-1 text-sm text-[#A3A3A3]">
                      <p>{tFooter("mondayFriday")}</p>
                      <p>{tFooter("saturday")}</p>
                      <p>{tFooter("sunday")}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Map Section */}
      <section className="bg-[#0A0A0A] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <AnimatedSection>
            <GoogleMapEmbed />
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
