export default function GoogleMapEmbed() {
  return (
    <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-[#262626] md:aspect-[4/3]">
      <iframe
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2745.8!2d6.9!3d46.385!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDbCsDIzJzA2LjAiTiA2wrA1NCcwMC4wIkU!5e0!3m2!1sfr!2sch!4v1"
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Hamilton Automobile AG - Rennaz, Suisse"
        className="absolute inset-0 h-full w-full"
      />

      {/* Fallback placeholder (hidden when iframe loads) */}
      <noscript>
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#141414]">
          {/* Map pin icon */}
          <svg
            className="mb-4 h-10 w-10 text-[#737373]"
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
          <p className="text-sm text-[#737373]">
            Hamilton Automobile AG
          </p>
          <p className="mt-1 text-xs text-[#525252]">
            Route Cantonale 1, 1847 Rennaz, Suisse
          </p>
        </div>
      </noscript>
    </div>
  );
}
