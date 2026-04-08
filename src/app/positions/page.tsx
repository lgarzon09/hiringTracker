import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { PositionFormDialog } from "@/components/positions/position-form-dialog";
import { PositionCard } from "@/components/positions/position-card";

export default async function PositionsPage() {
  const supabase = await createClient();
  const { data: positions } = await supabase
    .from("positions")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Positions</h1>
        <PositionFormDialog>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Position
          </Button>
        </PositionFormDialog>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {positions?.map((p) => (
          <PositionCard key={p.id} position={p} />
        ))}
      </div>
      {(!positions || positions.length === 0) && (
        <div className="text-center py-12 text-muted-foreground">
          No positions yet. Create a position to start tracking candidates.
        </div>
      )}
    </div>
  );
}
