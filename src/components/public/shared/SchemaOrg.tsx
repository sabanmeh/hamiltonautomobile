export default function SchemaOrg() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    name: "Hamilton Automobile AG",
    url: "https://hamilton-automobile.ch",
    logo: "https://hamilton-automobile.ch/logo.png",
    image: "https://hamilton-automobile.ch/showroom.jpg",
    description:
      "Hamilton Automobile AG, votre spécialiste en véhicules de prestige en Suisse.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Route Cantonale 1",
      addressLocality: "Rennaz",
      postalCode: "1847",
      addressCountry: "CH",
    },
    telephone: "+41219604060",
    email: "info@hamilton-automobile.ch",
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "10:00",
        closes: "17:00",
      },
    ],
    geo: {
      "@type": "GeoCoordinates",
      latitude: 46.3833,
      longitude: 6.9167,
    },
    sameAs: [
      "https://www.instagram.com/hamiltonautomobile",
      "https://www.facebook.com/hamiltonautomobile",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
