import { Skeleton } from "@/components/ui/skeleton";

export default function CalendrierLoading() {
  return (
    <div>
      {/* PageHeader skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-56 mt-2" />
        </div>
      </div>

      {/* StatCards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-admin-border bg-white p-6 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-9 w-16" />
              </div>
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar skeleton */}
      <div className="flex items-center gap-4 mb-4">
        <Skeleton className="h-9 w-[200px]" />
      </div>

      {/* Calendar skeleton */}
      <div className="rounded-xl border border-admin-border bg-white p-6 shadow-sm">
        {/* Calendar toolbar skeleton */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-9" />
            <Skeleton className="h-9 w-9" />
            <Skeleton className="h-9 w-24" />
          </div>
          <Skeleton className="h-7 w-48" />
          <div className="flex items-center gap-1">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-9 w-16" />
          </div>
        </div>

        {/* Calendar grid skeleton (month view) */}
        <div className="grid grid-cols-7 gap-px bg-admin-border">
          {/* Day headers */}
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={`header-${i}`} className="bg-admin-surface p-2">
              <Skeleton className="h-4 w-8 mx-auto" />
            </div>
          ))}
          {/* Day cells */}
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={`cell-${i}`}
              className="bg-white p-2 min-h-[80px]"
            >
              <Skeleton className="h-4 w-6 mb-2" />
              {i % 5 === 0 && <Skeleton className="h-5 w-full rounded" />}
              {i % 7 === 2 && (
                <>
                  <Skeleton className="h-5 w-full rounded mb-1" />
                  <Skeleton className="h-5 w-3/4 rounded" />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
