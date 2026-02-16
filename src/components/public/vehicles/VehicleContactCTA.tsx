"use client";

import { Link } from "@/i18n/navigation";

interface VehicleContactCTAProps {
  status: string;
  price: string;
  vehicleRef: string;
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

export default function VehicleContactCTA({
  status,
  price,
  vehicleRef,
}: VehicleContactCTAProps) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: vehicleRef,
          url: window.location.href,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="sticky top-[100px] rounded-xl border border-[#262626] bg-[#111111] p-6">
      {/* Status badge */}
      <div className="mb-4">
        <span
          className={`inline-block rounded-full px-3 py-1 text-xs ${getStatusStyles(status)}`}
        >
          {status}
        </span>
      </div>

      {/* Price */}
      <div className="mb-1">
        <span className="text-2xl font-mono text-[#C0C0C0]">{price}</span>
      </div>
      <p className="text-xs text-[#737373]">TVA non incluse</p>

      {/* Divider */}
      <div className="my-6 h-px bg-[#262626]" />

      {/* Contact section */}
      <h3 className="mb-4 text-lg font-light text-[#F5F5F5]">
        Interesse ?
      </h3>

      {/* Phone button */}
      <a
        href="tel:+41219604060"
        className="mb-3 flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#262626] bg-[#1A1A1A] px-4 py-3 text-sm text-[#F5F5F5] transition-all duration-200 hover:border-[#C0C0C0]/30 hover:bg-[#1E1E1E]"
      >
        {/* Phone icon */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-[#C0C0C0]"
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
        +41 21 960 40 60
      </a>

      {/* Email CTA */}
      <Link
        href={`/contact?vehicule=${encodeURIComponent(vehicleRef)}`}
        className="mb-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-[#0A0A0A] transition-all duration-200 hover:opacity-90"
        style={{
          background:
            "linear-gradient(135deg, #E8E8E8 0%, #C0C0C0 50%, #A8A8A8 100%)",
        }}
      >
        {/* Mail icon */}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
        Envoyer un message
      </Link>

      {/* Share button */}
      <button
        onClick={handleShare}
        className="flex w-full items-center justify-center gap-2 py-2 text-xs text-[#737373] transition-colors hover:text-[#A3A3A3]"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
        Partager ce vehicule
      </button>
    </div>
  );
}
