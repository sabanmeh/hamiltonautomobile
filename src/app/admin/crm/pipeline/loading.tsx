import { Skeleton } from "@/components/ui/skeleton"

export default function PipelineLoading() {
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* PageHeader skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-9 w-40 rounded-md" />
      </div>

      {/* Kanban columns skeleton */}
      <div className="flex-1 min-h-0">
        <div className="flex gap-4 h-full overflow-x-auto pb-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[300px] rounded-lg border border-admin-border bg-admin-bg-subtle"
            >
              {/* Column header */}
              <div className="p-3 border-b border-admin-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-3 w-3 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-5 w-8 rounded-full" />
                </div>
                <Skeleton className="h-3 w-20 mt-2" />
              </div>

              {/* Deal cards skeleton */}
              <div className="p-2 space-y-2">
                {Array.from({ length: Math.max(1, 3 - i) }).map((_, j) => (
                  <div
                    key={j}
                    className="rounded-lg border border-admin-border bg-white p-3 space-y-2"
                  >
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                    <div className="flex items-center justify-between pt-1">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-6 w-6 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
