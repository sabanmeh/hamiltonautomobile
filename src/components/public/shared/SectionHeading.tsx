interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export default function SectionHeading({
  title,
  subtitle,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignClasses = align === "center" ? "mx-auto text-center" : "";

  return (
    <div className={`${alignClasses} ${className}`}>
      <h2 className="text-3xl font-light tracking-tight text-[#D4D4D4] md:text-4xl">
        {title}
      </h2>

      {/* Chrome gradient accent line */}
      <div
        className={`mb-2 mt-4 h-px w-16 ${align === "center" ? "mx-auto" : ""}`}
        style={{
          background: "linear-gradient(90deg, #E8E8E8 0%, #8A8A8A 100%)",
        }}
      />

      {subtitle && (
        <p
          className={`mt-4 max-w-2xl text-base text-[#A3A3A3] ${
            align === "center" ? "mx-auto" : ""
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
