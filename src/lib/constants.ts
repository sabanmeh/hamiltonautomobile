export const APP_NAME = "Hamilton Automobile AG";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const LOCALES = ["fr", "de", "en", "it", "pt"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr";

export const VEHICLE_BRANDS = [
  "Alfa Romeo", "Aston Martin", "Audi", "Bentley", "BMW", "Bugatti",
  "Cadillac", "Chevrolet", "Citron", "Dodge", "Ferrari", "Fiat",
  "Ford", "Honda", "Hyundai", "Jaguar", "Jeep", "Kia", "Lamborghini",
  "Land Rover", "Lexus", "Lotus", "Maserati", "Mazda", "McLaren",
  "Mercedes-Benz", "Mini", "Mitsubishi", "Nissan", "Opel", "Peugeot",
  "Porsche", "Renault", "Rolls-Royce", "Seat", "Skoda", "Smart",
  "Subaru", "Suzuki", "Tesla", "Toyota", "Volkswagen", "Volvo",
] as const;

export const SWISS_CANTONS = [
  "AG", "AI", "AR", "BE", "BL", "BS", "FR", "GE", "GL", "GR",
  "JU", "LU", "NE", "NW", "OW", "SG", "SH", "SO", "SZ", "TG",
  "TI", "UR", "VD", "VS", "ZG", "ZH",
] as const;
