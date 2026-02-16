import { Skeleton } from "@/components/ui/skeleton"

export default function VehiculesLoading() {
  return (
    <div>
      {/* PageHeader skeleton */}
      <div className="flex items-center justify-between mb-8">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-9 w-44 rounded-md" />
      </div>

      {/* Filter bar skeleton */}
      <div className="space-y-4 mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:flex-wrap">
          <Skeleton className="h-9 w-full sm:max-w-xs" />
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-[180px]" />
          <Skeleton className="h-9 w-[180px]" />
        </div>
        <Skeleton className="h-5 w-28" />
      </div>

      {/* Table skeleton */}
      <div className="rounded-lg border border-admin-border bg-white overflow-hidden">
        {/* Table header */}
        <div className="flex items-center gap-4 border-b border-admin-border px-4 py-3">
          <Skeleton className="h-4 w-[60px]" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="hidden md:block h-4 w-16" />
          <Skeleton className="hidden md:block h-4 w-24" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-8 ml-auto" />
        </div>

        {/* Table rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b border-admin-border px-4 py-3 last:border-b-0"
          >
            {/* Photo */}
            <Skeleton className="h-10 w-[60px] rounded" />
            {/* Vehicle info */}
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
            {/* Status */}
            <Skeleton className="h-6 w-20 rounded-full" />
            {/* Price */}
            <Skeleton className="h-4 w-24" />
            {/* Km (hidden on mobile) */}
            <Skeleton className="hidden md:block h-4 w-20" />
            {/* Fuel (hidden on mobile) */}
            <Skeleton className="hidden md:block h-4 w-16" />
            {/* Published dot */}
            <Skeleton className="h-3 w-3 rounded-full" />
            {/* Actions */}
            <Skeleton className="h-8 w-8 rounded ml-auto" />
          </div>
        ))}
      </div>

      {/* Pagination skeleton */}
      <div className="flex items-center justify-between px-2 py-4">
        <Skeleton className="h-4 w-32" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-8 w-[120px]" />
          <div className="flex items-center gap-1">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </div>
    </div>
  )
}
