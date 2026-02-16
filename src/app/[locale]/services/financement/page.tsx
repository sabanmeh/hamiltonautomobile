import { setRequestLocale, getTranslations } from "next-intl/server";
import ServicePageTemplate from "@/components/public/services/ServicePageTemplate";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({
    locale,
    namespace: "Services.financement",
  });
  return {
    title: `${t("title")} | Hamilton Automobile AG`,
    description: t("description"),
  };
}

export default async function FinancementPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({
    locale,
    namespace: "Services.financement",
  });

  return (
    <ServicePageTemplate
      title={t("title")}
      subtitle={t("subtitle")}
      heroDescription={t("heroDescription")}
      sections={[
        {
          title: t("section1Title"),
          description: t("section1Description"),
          imageAlt: "Photo",
        },
        {
          title: t("section2Title"),
          description: t("section2Description"),
          imageAlt: "Photo",
        },
        {
          title: t("section3Title"),
          description: t("section3Description"),
          imageAlt: "Photo",
        },
      ]}
      ctaTitle={t("ctaTitle")}
      ctaDescription={t("ctaDescription")}
      ctaButtonText={t("ctaButton")}
      ctaButtonHref="/contact"
    />
  );
}
