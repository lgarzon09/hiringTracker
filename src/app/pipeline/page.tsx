import { createClient } from "@/lib/supabase/server";
import { KanbanBoard } from "@/components/pipeline/kanban-board";
import type { Candidate } from "@/lib/types";

export default async function PipelinePage() {
  const supabase = await createClient();
  const { data: candidates } = await supabase
    .from("candidates")
    .select("*, position:positions(*)")
    .order("stage_order", { ascending: true });

  const { data: positions } = await supabase
    .from("positions")
    .select("*")
    .eq("is_active", true)
    .order("title");

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Pipeline</h1>
      </div>
      <KanbanBoard
        initialCandidates={(candidates as Candidate[]) || []}
        positions={positions || []}
      />
    </div>
  );
}
