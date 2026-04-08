import { NextRequest, NextResponse } from "next/server";

const WEBHOOK_URL = process.env.AGENT_WEBHOOK_URL!;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, sessionId, candidateId } = body;

    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        sessionId,
        candidateId,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: "Webhook error", details: text },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
