"use client";

import { Link } from "@/i18n/navigation";

interface VehicleCardProps {
  vehicle: {
    slug: string;
    brand: string;
    model: string;
    year: number;
    mileage: string;
    fuel: string;
    price: string;
    status: string;
  };
}

function getStatusStyles(status: string) {
  switch (status) {
    case "Nouveau":
      return "bg-[#22C55E]/10 text-[#22C55E] border border-[#22C55E]/20";
    case "En stock":
      return "bg-[#C0C0C0]/10 text-[#C0C0C0] border border-[#C0C0C0]/20";
    case "Reserve":
      return "bg-[#F59E0B]/10 text-[#F59E0B] border border-[#F59E0B]/20";
    case "Vendu":
      return "bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20";
    default:
      return "bg-[#C0C0C0]/10 text-[#C0C0C0] border border-[#C0C0C0]/20";
  }
}

export default function VehicleCard({ vehicle }: VehicleCardProps) {
  return (
    <Link
      href={`/vehicules/${vehicle.slug}`}
      className="group block bg-[#111111] rounded-xl overflow-hidden border border-[#262626]/50 hover:border-[#C0C0C0]/30 transition-all duration-300 hover:scale-[1.02]"
    >
      {/* Image placeholder */}
      <div className="aspect-[4/3] bg-[#141414] relative flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 transition-transform duration-300 group-hover:scale-[1.08]"
          style={{
            background:
              "linear-gradient(135deg, rgba(192,192,192,0.03) 0%, transparent 60%)",
          }}
        />
        <span className="text-[#737373] text-sm tracking-wider uppercase relative z-10 transition-transform duration-300 group-hover:scale-[1.08]">
          Photo
        </span>
      </div>

      {/* Vehicle info */}
      <div className="p-5">
        {/* Brand + Model */}
        <h3 className="text-lg font-medium text-[#F5F5F5]">
          {vehicle.brand} {vehicle.model}
        </h3>

        {/* Year + Mileage + Fuel */}
        <p className="text-sm text-[#A3A3A3] mt-1.5">
          {vehicle.year}
          <span className="mx-2 text-[#404040]">&middot;</span>
          {vehicle.mileage}
          <span className="mx-2 text-[#404040]">&middot;</span>
          {vehicle.fuel}
        </p>

        {/* Price + Status */}
        <div className="flex items-center justify-between mt-4">
          <span className="text-lg font-mono text-[#C0C0C0]">
            {vehicle.price}
          </span>
          <span
            className={`px-2.5 py-0.5 text-xs rounded-full ${getStatusStyles(vehicle.status)}`}
          >
            {vehicle.status}
          </span>
        </div>
      </div>
    </Link>
  );
}
