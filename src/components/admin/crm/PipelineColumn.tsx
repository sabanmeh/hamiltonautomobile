"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { cn, formatPrice } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SortableDealCard, type DealCard } from "./DealCard"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StageWithDeals = {
  id: string
  name: string
  slug: string
  color: string
  sortOrder: number
  isClosed: boolean
  isWon: boolean
  deals: DealCard[]
}

// ---------------------------------------------------------------------------
// PipelineColumn
// ---------------------------------------------------------------------------

interface PipelineColumnProps {
  stage: StageWithDeals
}

export function PipelineColumn({ stage }: PipelineColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })

  const totalValue = stage.deals.reduce(
    (sum, deal) => sum + (deal.value ? Number(deal.value) : 0),
    0
  )

  const dealIds = stage.deals.map((d) => d.id)

  return (
    <div
      className={cn(
        "flex-shrink-0 w-[300px] flex flex-col rounded-lg border bg-admin-bg-subtle transition-colors",
        isOver
          ? "border-admin-primary bg-admin-primary/5"
          : "border-admin-border"
      )}
    >
      {/* Column header */}
      <div className="p-3 border-b border-admin-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: stage.color }}
            />
            <h3 className="text-sm font-semibold text-admin-text-primary truncate">
              {stage.name}
            </h3>
          </div>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            {stage.deals.length}
          </Badge>
        </div>
        {totalValue > 0 && (
          <p className="text-xs text-admin-text-secondary mt-1 font-mono">
            {formatPrice(totalValue)}
          </p>
        )}
      </div>

      {/* Cards area */}
      <div ref={setNodeRef} className="flex-1 min-h-[120px]">
        <ScrollArea className="h-full max-h-[calc(100vh-16rem)]">
          <SortableContext
            items={dealIds}
            strategy={verticalListSortingStrategy}
          >
            <div className="p-2 space-y-2">
              {stage.deals.map((deal) => (
                <SortableDealCard key={deal.id} deal={deal} />
              ))}
            </div>
          </SortableContext>
        </ScrollArea>
      </div>
    </div>
  )
}
