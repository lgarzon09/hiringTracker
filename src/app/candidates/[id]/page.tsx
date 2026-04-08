import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { STAGES } from "@/lib/constants";
import type { Stage } from "@/lib/constants";
import type { Candidate, Note } from "@/lib/types";
import { CandidateNotes } from "@/components/candidates/candidate-notes";
import { CandidateProfile } from "@/components/candidates/candidate-profile";
import { CandidateCv } from "@/components/candidates/candidate-cv";
import Link from "next/link";
import { ArrowLeft, MessageSquare } from "lucide-react";

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("*, position:positions(*)")
    .eq("id", id)
    .single();

  if (!candidate) notFound();

  const { data: notes } = await supabase
    .from("notes")
    .select("*")
    .eq("candidate_id", id)
    .order("created_at", { ascending: false });

  const { data: positions } = await supabase
    .from("positions")
    .select("*")
    .eq("is_active", true)
    .order("title");

  const { data: session } = await supabase
    .from("interview_sessions")
    .select("*")
    .eq("candidate_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="p-6 max-w-4xl">
      <Link
        href="/candidates"
        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4"
      >
        <ArrowLeft className="h-3 w-3" />
        Back to Candidates
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{candidate.name}</h1>
          <p className="text-muted-foreground">
            {candidate.position?.title || "No position assigned"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className={STAGES[candidate.stage as Stage]?.color}
          >
            {STAGES[candidate.stage as Stage]?.label}
          </Badge>
          <Link href={`/interview/${candidate.id}`}>
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4 mr-2" />
              AI Interview
            </Button>
          </Link>
        </div>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notes">
            Notes {notes && notes.length > 0 && `(${notes.length})`}
          </TabsTrigger>
          <TabsTrigger value="cv">CV</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <CandidateProfile
            candidate={candidate as Candidate}
            positions={positions || []}
          />
        </TabsContent>

        <TabsContent value="notes" className="mt-4">
          <CandidateNotes
            candidateId={candidate.id}
            initialNotes={(notes as Note[]) || []}
          />
        </TabsContent>

        <TabsContent value="cv" className="mt-4">
          <CandidateCv candidate={candidate as Candidate} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
