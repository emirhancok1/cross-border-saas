"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Pencil } from "lucide-react"
import { useTranslations } from "next-intl"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { reorderLeadColumn } from "@/lib/actions/leads"
import { leadStatuses } from "@/lib/validations"
import type { LeadStatus } from "@/generated/prisma/enums"

export type PipelineLead = {
  id: string
  firstName: string
  lastName: string | null
  email: string | null
  company: { name: string }
}

type Columns = Record<LeadStatus, PipelineLead[]>

const statusList = leadStatuses as readonly LeadStatus[]

function findColumnOf(columns: Columns, leadId: string) {
  return statusList.find((status) =>
    columns[status].some((lead) => lead.id === leadId)
  )
}

export function PipelineBoard({
  initialColumns,
}: {
  initialColumns: Columns
}) {
  const [columns, setColumns] = useState(initialColumns)
  const [activeLead, setActiveLead] = useState<PipelineLead | null>(null)
  const [, startTransition] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id)
    const status = findColumnOf(columns, id)
    if (!status) return
    setActiveLead(columns[status].find((lead) => lead.id === id) ?? null)
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)

    const activeStatus = findColumnOf(columns, activeId)
    const overStatus = statusList.includes(overId as LeadStatus)
      ? (overId as LeadStatus)
      : findColumnOf(columns, overId)

    if (!activeStatus || !overStatus || activeStatus === overStatus) return

    setColumns((prev) => {
      const activeItems = prev[activeStatus]
      const overItems = prev[overStatus]
      const activeIndex = activeItems.findIndex((lead) => lead.id === activeId)
      if (activeIndex === -1) return prev

      const overIndex = overItems.findIndex((lead) => lead.id === overId)
      const movedLead = activeItems[activeIndex]
      const newActiveItems = activeItems.filter((lead) => lead.id !== activeId)
      const insertIndex = overIndex >= 0 ? overIndex : overItems.length

      return {
        ...prev,
        [activeStatus]: newActiveItems,
        [overStatus]: [
          ...overItems.slice(0, insertIndex),
          movedLead,
          ...overItems.slice(insertIndex),
        ],
      }
    })
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveLead(null)
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const activeStatus = findColumnOf(columns, activeId)
    if (!activeStatus) return

    const overStatus = statusList.includes(overId as LeadStatus)
      ? (overId as LeadStatus)
      : findColumnOf(columns, overId)
    if (!overStatus) return

    let nextColumns = columns

    if (activeStatus === overStatus) {
      const items = columns[activeStatus]
      const activeIndex = items.findIndex((lead) => lead.id === activeId)
      const overIndex = items.findIndex((lead) => lead.id === overId)
      if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
        nextColumns = {
          ...columns,
          [activeStatus]: arrayMove(items, activeIndex, overIndex),
        }
        setColumns(nextColumns)
      }
    }

    const orderedIds = nextColumns[overStatus].map((lead) => lead.id)
    startTransition(() => {
      reorderLeadColumn(overStatus, orderedIds)
    })
  }

  return (
    <DndContext
      id="pipeline-board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statusList.map((status) => (
          <PipelineColumn
            key={status}
            status={status}
            leads={columns[status]}
          />
        ))}
      </div>
      <DragOverlay>
        {activeLead ? <PipelineCard lead={activeLead} dragging /> : null}
      </DragOverlay>
    </DndContext>
  )
}

function PipelineColumn({
  status,
  leads,
}: {
  status: LeadStatus
  leads: PipelineLead[]
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const tCommon = useTranslations("Common")
  const tPipeline = useTranslations("Pipeline")

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-medium">{tCommon(`leadStatus.${status}`)}</h2>
        <Badge variant="secondary">{leads.length}</Badge>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-24 flex-col gap-2 rounded-lg border border-dashed p-2 transition-colors",
          isOver ? "border-primary bg-primary/5" : "border-border"
        )}
      >
        <SortableContext
          items={leads.map((lead) => lead.id)}
          strategy={verticalListSortingStrategy}
        >
          {leads.map((lead) => (
            <SortablePipelineCard key={lead.id} lead={lead} />
          ))}
        </SortableContext>
        {leads.length === 0 && (
          <p className="py-4 text-center text-xs text-muted-foreground">
            {tPipeline("noLeads")}
          </p>
        )}
      </div>
    </div>
  )
}

function SortablePipelineCard({ lead }: { lead: PipelineLead }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: lead.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <PipelineCard lead={lead} dragging={isDragging} />
    </div>
  )
}

function PipelineCard({
  lead,
  dragging,
}: {
  lead: PipelineLead
  dragging?: boolean
}) {
  const t = useTranslations("Pipeline")

  return (
    <Card
      className={cn(
        "gap-1 py-3 cursor-grab touch-none active:cursor-grabbing",
        dragging && "opacity-50 shadow-lg"
      )}
    >
      <CardContent className="flex items-start justify-between gap-2 px-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-medium">
            {lead.firstName} {lead.lastName ?? ""}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {lead.company.name}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          className="shrink-0"
          nativeButton={false}
          render={<Link href={`/dashboard/leads/${lead.id}/edit`} />}
        >
          <Pencil />
          <span className="sr-only">{t("editSr")}</span>
        </Button>
      </CardContent>
    </Card>
  )
}
