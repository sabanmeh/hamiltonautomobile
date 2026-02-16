import { setRequestLocale, getTranslations } from "next-intl/server";
import HeroSection from "@/components/public/home/HeroSection";
import LatestArrivals from "@/components/public/home/LatestArrivals";
import ServicesGrid from "@/components/public/home/ServicesGrid";
import GarageInfoSection from "@/components/public/home/GarageInfoSection";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata.home" });
  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main>
      <HeroSection />
      <LatestArrivals />
      <ServicesGrid />
      <GarageInfoSection />
    </main>
  );
}
