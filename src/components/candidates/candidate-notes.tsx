"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { Note } from "@/lib/types";
import { Trash2 } from "lucide-react";

interface Props {
  candidateId: string;
  initialNotes: Note[];
}

export function CandidateNotes({ candidateId, initialNotes }: Props) {
  const [notes, setNotes] = useState(initialNotes);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const router = useRouter();

  async function handleAddNote() {
    if (!content.trim()) return;
    setLoading(true);

    const { data, error } = await supabase
      .from("notes")
      .insert({ candidate_id: candidateId, content: content.trim() })
      .select()
      .single();

    setLoading(false);

    if (error) {
      toast.error("Failed to add note");
      return;
    }

    setNotes([data, ...notes]);
    setContent("");
  }

  async function handleDeleteNote(noteId: string) {
    const { error } = await supabase.from("notes").delete().eq("id", noteId);

    if (error) {
      toast.error("Failed to delete note");
      return;
    }

    setNotes(notes.filter((n) => n.id !== noteId));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Add a note..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />
          <Button
            onClick={handleAddNote}
            disabled={loading || !content.trim()}
            size="sm"
          >
            {loading ? "Adding..." : "Add Note"}
          </Button>
        </div>

        {notes.length > 0 && <Separator />}

        <div className="space-y-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="p-3 rounded-md border bg-muted/30 group"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {new Date(note.created_at).toLocaleString()}
              </p>
            </div>
          ))}
          {notes.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No notes yet.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
