"use client";

import { useState } from "react";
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
} from "@dnd-kit/core";
import { STAGES, STAGE_ORDER, type Stage } from "@/lib/constants";
import type { Candidate, Position } from "@/lib/types";
import { KanbanColumn } from "./kanban-column";
import { KanbanCard } from "./kanban-card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { CandidateFormDialog } from "@/components/candidates/candidate-form-dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Props {
  initialCandidates: Candidate[];
  positions: Position[];
}

export function KanbanBoard({ initialCandidates, positions }: Props) {
  const [candidates, setCandidates] = useState(initialCandidates);
  const [activeId, setActiveId] = useState<string | null>(null);
  const supabase = createClient();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const activeCandidate = candidates.find((c) => c.id === activeId);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeCandidate = candidates.find((c) => c.id === active.id);
    if (!activeCandidate) return;

    const overStage = over.data?.current?.stage as Stage | undefined;
    const overCandidateStage = candidates.find(
      (c) => c.id === over.id
    )?.stage;
    const targetStage = overStage || overCandidateStage;

    if (targetStage && activeCandidate.stage !== targetStage) {
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === active.id ? { ...c, stage: targetStage } : c
        )
      );
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active } = event;
    setActiveId(null);

    const candidate = candidates.find((c) => c.id === active.id);
    if (!candidate) return;

    const { error } = await supabase
      .from("candidates")
      .update({
        stage: candidate.stage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", candidate.id);

    if (error) {
      toast.error("Failed to update stage");
      setCandidates(initialCandidates);
    }
  }

  const grouped = STAGE_ORDER.reduce(
    (acc, stage) => {
      acc[stage] = candidates.filter((c) => c.stage === stage);
      return acc;
    },
    {} as Record<Stage, Candidate[]>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      <div className="mb-4">
        <CandidateFormDialog positions={positions}>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
        </CandidateFormDialog>
      </div>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto flex-1 pb-4">
          {STAGE_ORDER.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              label={STAGES[stage].label}
              color={STAGES[stage].color}
              candidates={grouped[stage]}
            />
          ))}
        </div>
        <DragOverlay>
          {activeCandidate ? (
            <KanbanCard candidate={activeCandidate} isDragging />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
