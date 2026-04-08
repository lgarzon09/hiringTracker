"use client";

import { useDraggable } from "@dnd-kit/core";
import type { Candidate } from "@/lib/types";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Mail, Phone } from "lucide-react";

interface Props {
  candidate: Candidate;
  isDragging?: boolean;
}

export function KanbanCard({ candidate, isDragging }: Props) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: candidate.id,
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "cursor-grab active:cursor-grabbing",
        isDragging && "opacity-80 shadow-lg rotate-2"
      )}
    >
      <CardContent className="p-3">
        <Link
          href={`/candidates/${candidate.id}`}
          className="font-medium text-sm hover:underline block mb-1"
          onClick={(e) => e.stopPropagation()}
        >
          {candidate.name}
        </Link>
        {candidate.position?.title && (
          <p className="text-xs text-muted-foreground mb-2">
            {candidate.position.title}
          </p>
        )}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {candidate.email && (
            <span className="flex items-center gap-1">
              <Mail className="h-3 w-3" />
              {candidate.email}
            </span>
          )}
          {candidate.phone && (
            <span className="flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {candidate.phone}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
