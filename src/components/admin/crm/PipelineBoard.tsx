"use client"

import { useState, useCallback, useTransition } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import { arrayMove } from "@dnd-kit/sortable"
import { toast } from "sonner"

import { moveDealToStage, reorderDealsInStage } from "@/lib/actions/crm"
import { PipelineColumn, type StageWithDeals } from "./PipelineColumn"
import { DealCardComponent, type DealCard } from "./DealCard"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Advisor = {
  id: string
  firstName: string
  lastName: string
}

// ---------------------------------------------------------------------------
// PipelineBoard
// ---------------------------------------------------------------------------

interface PipelineBoardProps {
  initialStages: StageWithDeals[]
  advisors: Advisor[]
}

export function PipelineBoard({ initialStages }: PipelineBoardProps) {
  const [stages, setStages] = useState<StageWithDeals[]>(initialStages)
  const [activeDeal, setActiveDeal] = useState<DealCard | null>(null)
  const [isPending, startTransition] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  // -----------------------------------------------------------------------
  // Helpers
  // -----------------------------------------------------------------------

  const findStageByDealId = useCallback(
    (dealId: string): StageWithDeals | undefined => {
      return stages.find((stage) =>
        stage.deals.some((deal) => deal.id === dealId)
      )
    },
    [stages]
  )

  const findDealById = useCallback(
    (dealId: string): DealCard | undefined => {
      for (const stage of stages) {
        const deal = stage.deals.find((d) => d.id === dealId)
        if (deal) return deal
      }
      return undefined
    },
    [stages]
  )

  // -----------------------------------------------------------------------
  // Drag handlers
  // -----------------------------------------------------------------------

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const { active } = event
      const deal = findDealById(active.id as string)
      if (deal) {
        setActiveDeal(deal)
      }
    },
    [findDealById]
  )

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event
      if (!over) return

      const activeId = active.id as string
      const overId = over.id as string

      const activeStage = findStageByDealId(activeId)
      if (!activeStage) return

      // Check if over is a stage (column) or a deal card
      const overStage =
        stages.find((s) => s.id === overId) ?? findStageByDealId(overId)

      if (!overStage || activeStage.id === overStage.id) return

      // Move the deal to the new stage optimistically
      setStages((prev) => {
        const newStages = prev.map((stage) => ({
          ...stage,
          deals: [...stage.deals],
        }))

        const sourceStage = newStages.find((s) => s.id === activeStage.id)
        const destStage = newStages.find((s) => s.id === overStage.id)
        if (!sourceStage || !destStage) return prev

        const dealIndex = sourceStage.deals.findIndex((d) => d.id === activeId)
        if (dealIndex === -1) return prev

        const [movedDeal] = sourceStage.deals.splice(dealIndex, 1)

        // Find the position to insert
        const overDealIndex = destStage.deals.findIndex((d) => d.id === overId)
        if (overDealIndex !== -1) {
          destStage.deals.splice(overDealIndex, 0, movedDeal)
        } else {
          destStage.deals.push(movedDeal)
        }

        return newStages
      })
    },
    [findStageByDealId, stages]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveDeal(null)

      if (!over) return

      const activeId = active.id as string
      const overId = over.id as string

      const activeStage = findStageByDealId(activeId)
      if (!activeStage) return

      // Check if dropped on a stage column directly
      const overIsStage = stages.some((s) => s.id === overId)
      const overStage = overIsStage
        ? stages.find((s) => s.id === overId)
        : findStageByDealId(overId)

      if (!overStage) return

      if (activeStage.id === overStage.id) {
        // Same stage - reorder
        const oldIndex = activeStage.deals.findIndex((d) => d.id === activeId)
        const newIndex = activeStage.deals.findIndex((d) => d.id === overId)

        if (oldIndex !== newIndex && newIndex !== -1) {
          setStages((prev) => {
            const newStages = prev.map((stage) => {
              if (stage.id !== activeStage.id) return stage
              return {
                ...stage,
                deals: arrayMove(stage.deals, oldIndex, newIndex),
              }
            })
            return newStages
          })

          // Persist reorder
          const reorderedDeals = arrayMove(
            activeStage.deals,
            oldIndex,
            newIndex
          )
          const dealIds = reorderedDeals.map((d) => d.id)

          startTransition(async () => {
            const result = await reorderDealsInStage(activeStage.id, dealIds)
            if (!result.success) {
              toast.error("Erreur lors du reordonnancement")
              setStages(initialStages)
            }
          })
        }
      } else {
        // Different stage - move deal
        // State is already updated optimistically in handleDragOver
        startTransition(async () => {
          const result = await moveDealToStage(activeId, overStage.id)
          if (!result.success) {
            toast.error(
              "error" in result
                ? result.error
                : "Erreur lors du deplacement de l'affaire"
            )
            setStages(initialStages)
          }
        })
      }
    },
    [findStageByDealId, stages, initialStages, startTransition]
  )

  // -----------------------------------------------------------------------
  // Render
  // -----------------------------------------------------------------------

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 h-full overflow-x-auto pb-4 admin-scrollbar">
        {stages.map((stage) => (
          <PipelineColumn key={stage.id} stage={stage} />
        ))}
      </div>

      <DragOverlay>
        {activeDeal ? (
          <div className="w-[280px]">
            <DealCardComponent deal={activeDeal} isDragging />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
