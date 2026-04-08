"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { Candidate } from "@/lib/types";
import { Upload, FileText, ExternalLink, Trash2 } from "lucide-react";

interface Props {
  candidate: Candidate;
}

export function CandidateCv({ candidate }: Props) {
  const [uploading, setUploading] = useState(false);
  const [cvUrl, setCvUrl] = useState(candidate.cv_url);
  const supabase = createClient();
  const router = useRouter();

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10MB");
      return;
    }

    setUploading(true);

    const filePath = `${candidate.id}/${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("cvs")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      toast.error("Failed to upload CV");
      setUploading(false);
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("cvs").getPublicUrl(filePath);

    const { error: updateError } = await supabase
      .from("candidates")
      .update({ cv_url: publicUrl, updated_at: new Date().toISOString() })
      .eq("id", candidate.id);

    setUploading(false);

    if (updateError) {
      toast.error("Failed to save CV URL");
      return;
    }

    setCvUrl(publicUrl);
    toast.success("CV uploaded");
    router.refresh();
  }

  async function handleRemove() {
    const { error } = await supabase
      .from("candidates")
      .update({ cv_url: null, updated_at: new Date().toISOString() })
      .eq("id", candidate.id);

    if (error) {
      toast.error("Failed to remove CV");
      return;
    }

    setCvUrl(null);
    toast.success("CV removed");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>CV / Resume</CardTitle>
      </CardHeader>
      <CardContent>
        {cvUrl ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-muted-foreground" />
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                View CV <ExternalLink className="h-3 w-3" />
              </a>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive ml-auto"
                onClick={handleRemove}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Remove
              </Button>
            </div>
            <iframe
              src={cvUrl}
              className="w-full h-[600px] rounded-md border"
              title="Candidate CV"
            />
          </div>
        ) : (
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-4">
              Upload a PDF file (max 10MB)
            </p>
            <label className="cursor-pointer">
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleUpload}
                disabled={uploading}
              />
              <span className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium h-8 px-2.5">
                {uploading ? "Uploading..." : "Choose File"}
              </span>
            </label>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
