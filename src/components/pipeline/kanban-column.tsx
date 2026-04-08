"use client";

import { useDroppable } from "@dnd-kit/core";
import type { Candidate } from "@/lib/types";
import type { Stage } from "@/lib/constants";
import { KanbanCard } from "./kanban-card";
import { cn } from "@/lib/utils";

interface Props {
  stage: Stage;
  label: string;
  color: string;
  candidates: Candidate[];
}

export function KanbanColumn({ stage, label, color, candidates }: Props) {
  const { isOver, setNodeRef } = useDroppable({
    id: `column-${stage}`,
    data: { stage },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col min-w-[280px] w-[280px] rounded-lg border bg-muted/20",
        isOver && "ring-2 ring-primary/30"
      )}
    >
      <div className="p-3 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={cn("text-xs font-medium px-2 py-0.5 rounded-full border", color)}
          >
            {label}
          </span>
        </div>
        <span className="text-xs text-muted-foreground font-medium">
          {candidates.length}
        </span>
      </div>
      <div className="flex-1 p-2 space-y-2 overflow-y-auto">
        {candidates.map((candidate) => (
          <KanbanCard key={candidate.id} candidate={candidate} />
        ))}
        {candidates.length === 0 && (
          <div className="text-center py-8 text-xs text-muted-foreground">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}
