"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PositionFormDialog } from "./position-form-dialog";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { Position } from "@/lib/types";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  position: Position;
}

export function PositionCard({ position }: Props) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm("Delete this position?")) return;

    const { error } = await supabase
      .from("positions")
      .delete()
      .eq("id", position.id);

    if (error) {
      toast.error("Failed to delete position");
      return;
    }

    toast.success("Position deleted");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{position.title}</CardTitle>
          <div className="flex gap-1">
            <PositionFormDialog position={position}>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Pencil className="h-3 w-3" />
              </Button>
            </PositionFormDialog>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={handleDelete}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
        <Badge variant={position.is_active ? "default" : "secondary"}>
          {position.is_active ? "Active" : "Inactive"}
        </Badge>
      </CardHeader>
      <CardContent>
        {position.description && (
          <p className="text-sm text-muted-foreground line-clamp-3 mb-2">
            {position.description}
          </p>
        )}
        {position.requirements && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            <span className="font-medium">Requirements:</span>{" "}
            {position.requirements}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
