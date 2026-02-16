import { Skeleton } from "@/components/ui/skeleton"

export default function EditVehiculeLoading() {
  return (
    <div>
      {/* Page header skeleton */}
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-72" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      {/* Tabs skeleton */}
      <div className="space-y-6">
        <Skeleton className="h-10 w-full max-w-3xl" />

        {/* Form fields skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Footer skeleton */}
      <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-4 mt-8">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-48" />
      </div>
    </div>
  )
}
