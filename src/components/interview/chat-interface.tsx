"use client";

import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { ChatMessage, InterviewSession } from "@/lib/types";
import { Send, Bot, User, Loader2 } from "lucide-react";

interface Props {
  candidateId: string;
  candidateName: string;
  positionTitle: string;
  initialSession: InterviewSession | null;
}

export function ChatInterface({
  candidateId,
  candidateName,
  positionTitle,
  initialSession,
}: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(
    initialSession?.messages || []
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(initialSession?.id || null);
  const [initialized, setInitialized] = useState(!!initialSession);
  const scrollRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!initialized) {
      startSession();
    }
  }, []);

  async function startSession() {
    setLoading(true);

    // Create a new session in Supabase
    const { data: session, error: sessionError } = await supabase
      .from("interview_sessions")
      .insert({ candidate_id: candidateId, messages: [] })
      .select()
      .single();

    if (sessionError || !session) {
      toast.error("Failed to start interview session");
      setLoading(false);
      return;
    }

    setSessionId(session.id);

    // Send initial message to webhook
    const initialMessage = `Starting interview for candidate "${candidateName}" for the position "${positionTitle}". Please provide the first interview question.`;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: initialMessage,
          sessionId: session.id,
          candidateId,
        }),
      });

      if (!response.ok) throw new Error("Webhook error");

      const data = await response.json();
      const agentReply = typeof data === "string" ? data : data.output || data.message || data.response || JSON.stringify(data);

      const newMessages: ChatMessage[] = [
        {
          role: "assistant",
          content: agentReply,
          timestamp: new Date().toISOString(),
        },
      ];

      setMessages(newMessages);
      await saveMessages(session.id, newMessages);
    } catch {
      toast.error("Failed to connect to AI agent");
    }

    setLoading(false);
    setInitialized(true);
  }

  async function sendMessage() {
    if (!input.trim() || loading || !sessionId) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input.trim(),
          sessionId,
          candidateId,
        }),
      });

      if (!response.ok) throw new Error("Webhook error");

      const data = await response.json();
      const agentReply = typeof data === "string" ? data : data.output || data.message || data.response || JSON.stringify(data);

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: agentReply,
        timestamp: new Date().toISOString(),
      };

      const allMessages = [...updatedMessages, assistantMessage];
      setMessages(allMessages);
      await saveMessages(sessionId, allMessages);
    } catch {
      toast.error("Failed to get response from AI agent");
    }

    setLoading(false);
  }

  async function saveMessages(sid: string, msgs: ChatMessage[]) {
    await supabase
      .from("interview_sessions")
      .update({
        messages: msgs,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sid);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <Card className="flex-1 flex flex-col min-h-0">
      <CardContent className="flex-1 flex flex-col p-0 min-h-0">
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    msg.role === "assistant"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <Bot className="h-4 w-4" />
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.role === "assistant"
                      ? "bg-muted"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className="text-xs opacity-50 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="bg-muted rounded-lg px-4 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-4 flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type candidate's answer or your question..."
            rows={2}
            className="resize-none"
            disabled={loading}
          />
          <Button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            size="icon"
            className="h-auto"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
