import type { Stage } from "./constants";

export interface Position {
  id: string;
  title: string;
  description: string;
  requirements: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Candidate {
  id: string;
  position_id: string | null;
  name: string;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  cv_url: string | null;
  stage: Stage;
  stage_order: number;
  created_at: string;
  updated_at: string;
  position?: Position;
}

export interface Note {
  id: string;
  candidate_id: string;
  content: string;
  created_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface InterviewSession {
  id: string;
  candidate_id: string;
  messages: ChatMessage[];
  verdict: "good_fit" | "bad_fit" | null;
  summary: string | null;
  created_at: string;
  updated_at: string;
}
