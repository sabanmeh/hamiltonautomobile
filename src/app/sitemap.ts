import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const baseUrl = "https://hamilton-automobile.ch";
const locales = ["fr", "de", "en", "it", "pt"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    "",
    "/vehicules",
    "/contact",
    "/services/depot-vente",
    "/services/reprise",
    "/services/mandat",
    "/services/financement",
  ];

  const entries: MetadataRoute.Sitemap = [];

  // Static pages
  for (const locale of locales) {
    for (const page of staticPages) {
      entries.push({
        url: `${baseUrl}/${locale}${page}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "daily" : "weekly",
        priority: page === "" ? 1.0 : page === "/vehicules" ? 0.9 : 0.8,
      });
    }
  }

  // Dynamic vehicle pages
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
    });

    for (const vehicle of vehicles) {
      for (const locale of locales) {
        entries.push({
          url: `${baseUrl}/${locale}/vehicules/${vehicle.slug}`,
          lastModified: vehicle.updatedAt,
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }
  } catch {
    // If DB is unavailable, just return static pages
  }

  return entries;
}
