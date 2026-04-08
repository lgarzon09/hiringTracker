import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ChatInterface } from "@/components/interview/chat-interface";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { InterviewSession } from "@/lib/types";

export default async function InterviewPage({
  params,
}: {
  params: Promise<{ candidateId: string }>;
}) {
  const { candidateId } = await params;
  const supabase = await createClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("*, position:positions(*)")
    .eq("id", candidateId)
    .single();

  if (!candidate) notFound();

  const { data: session } = await supabase
    .from("interview_sessions")
    .select("*")
    .eq("candidate_id", candidateId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="p-6 h-full flex flex-col max-w-4xl">
      <Link
        href={`/candidates/${candidateId}`}
        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-4"
      >
        <ArrowLeft className="h-3 w-3" />
        Back to {candidate.name}
      </Link>

      <div className="mb-4">
        <h1 className="text-2xl font-bold">
          AI Interview — {candidate.name}
        </h1>
        <p className="text-muted-foreground">
          Position: {candidate.position?.title || "None"}
        </p>
      </div>

      <ChatInterface
        candidateId={candidateId}
        candidateName={candidate.name}
        positionTitle={candidate.position?.title || ""}
        initialSession={(session as InterviewSession) || null}
      />
    </div>
  );
}
