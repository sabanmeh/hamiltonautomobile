"use client";

import AnimatedSection from "@/components/public/shared/AnimatedSection";
import ChromeButton from "@/components/public/shared/ChromeButton";

interface ServicePageProps {
  title: string;
  subtitle: string;
  heroDescription: string;
  sections: Array<{
    title: string;
    description: string;
    imageAlt: string;
  }>;
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonText: string;
  ctaButtonHref: string;
}

export default function ServicePageTemplate({
  title,
  subtitle,
  heroDescription,
  sections,
  ctaTitle,
  ctaDescription,
  ctaButtonText,
  ctaButtonHref,
}: ServicePageProps) {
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
              {title}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-[#A3A3A3]">
              {subtitle}
            </p>
          </AnimatedSection>
          <AnimatedSection delay={0.2}>
            <p className="mx-auto mt-8 max-w-3xl leading-relaxed text-[#A3A3A3]">
              {heroDescription}
            </p>
          </AnimatedSection>
        </div>
      </section>

      {/* Alternating Content Sections */}
      {sections.map((section, index) => {
        const isEven = index % 2 === 1;

        return (
          <section
            key={index}
            className="border-t border-[#1F1F1F] bg-[#0A0A0A] py-20"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-2">
              {/* Text Side */}
              <AnimatedSection
                direction={isEven ? "right" : "left"}
                className={isEven ? "order-2 md:order-2" : "order-2 md:order-1"}
              >
                <h2 className="text-2xl font-light text-[#D4D4D4]">
                  {section.title}
                </h2>
                <div
                  className="mt-4 h-px w-12"
                  style={{
                    background:
                      "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)",
                  }}
                />
                <p className="mt-4 leading-relaxed text-[#A3A3A3]">
                  {section.description}
                </p>
              </AnimatedSection>

              {/* Image Placeholder Side */}
              <AnimatedSection
                direction={isEven ? "left" : "right"}
                className={isEven ? "order-1 md:order-1" : "order-1 md:order-2"}
              >
                <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-[#262626] bg-[#141414]">
                  <span className="text-sm uppercase tracking-[0.2em] text-[#525252]">
                    {section.imageAlt}
                  </span>
                </div>
              </AnimatedSection>
            </div>
          </section>
        );
      })}

      {/* CTA Section */}
      <section className="bg-[#0D0D0D] py-20">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <AnimatedSection>
            <h2 className="bg-gradient-to-r from-[#E8E8E8] via-[#C0C0C0] to-[#8A8A8A] bg-clip-text text-3xl font-light text-transparent">
              {ctaTitle}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[#A3A3A3]">
              {ctaDescription}
            </p>
            <div className="mt-8">
              <ChromeButton href={ctaButtonHref} variant="outline" size="lg">
                {ctaButtonText}
              </ChromeButton>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
