interface Spec {
  label: string;
  value: string;
}

interface VehicleSpecsProps {
  specs: Spec[];
}

export default function VehicleSpecs({ specs }: VehicleSpecsProps) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-0 sm:grid-cols-2">
      {specs.map((spec, index) => (
        <div
          key={index}
          className="flex items-baseline justify-between border-b border-[#262626]/50 py-3"
        >
          <span className="text-xs uppercase tracking-wider text-[#737373]">
            {spec.label}
          </span>
          <span className="text-sm text-[#F5F5F5]">{spec.value}</span>
        </div>
      ))}
    </div>
  );
}
