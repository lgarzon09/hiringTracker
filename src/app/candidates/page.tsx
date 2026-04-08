import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STAGES } from "@/lib/constants";
import type { Candidate } from "@/lib/types";
import type { Stage } from "@/lib/constants";
import { Plus } from "lucide-react";
import { CandidateFormDialog } from "@/components/candidates/candidate-form-dialog";

export default async function CandidatesPage() {
  const supabase = await createClient();
  const { data: candidates } = await supabase
    .from("candidates")
    .select("*, position:positions(id, title)")
    .order("created_at", { ascending: false });

  const { data: positions } = await supabase
    .from("positions")
    .select("*")
    .eq("is_active", true)
    .order("title");

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Candidates</h1>
        <CandidateFormDialog positions={positions || []}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
        </CandidateFormDialog>
      </div>
      <div className="border rounded-lg">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="text-left p-3 font-medium text-sm">Name</th>
              <th className="text-left p-3 font-medium text-sm">Position</th>
              <th className="text-left p-3 font-medium text-sm">Email</th>
              <th className="text-left p-3 font-medium text-sm">Stage</th>
              <th className="text-left p-3 font-medium text-sm">Added</th>
            </tr>
          </thead>
          <tbody>
            {(candidates as Candidate[])?.map((c) => (
              <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="p-3">
                  <Link
                    href={`/candidates/${c.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {c.name}
                  </Link>
                </td>
                <td className="p-3 text-sm text-muted-foreground">
                  {c.position?.title || "—"}
                </td>
                <td className="p-3 text-sm text-muted-foreground">
                  {c.email || "—"}
                </td>
                <td className="p-3">
                  <Badge
                    variant="outline"
                    className={STAGES[c.stage as Stage]?.color}
                  >
                    {STAGES[c.stage as Stage]?.label}
                  </Badge>
                </td>
                <td className="p-3 text-sm text-muted-foreground">
                  {new Date(c.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {(!candidates || candidates.length === 0) && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-muted-foreground">
                  No candidates yet. Add your first candidate to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
