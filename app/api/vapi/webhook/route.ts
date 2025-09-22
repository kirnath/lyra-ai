import { NextRequest, NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

// Note: Add signature verification with Vapi when available (TODO).

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Generic fields we expect from Vapi events
    const assistantId: string | undefined = body?.assistantId || body?.assistant_id
    const callId: string | undefined = body?.callId || body?.call_id
    const type: string | undefined = body?.type || body?.event || "unknown"
    const role: string | undefined = body?.role || body?.speaker
    const text: string | undefined = body?.text || body?.transcript || body?.content

    // Store raw event for audit/debug
    try {
      await supabase.from("call_events").insert({
        assistant_id: assistantId ?? null,
        call_id: callId ?? null,
        event_type: type,
        role: role ?? null,
        content: typeof text === "string" ? text : null,
        raw: body,
      })
    } catch (err) {
      // log but continue
      console.error("Failed to insert call_events:", err)
    }

    // If this event includes transcript text, also store a simplified transcript row
    if (typeof text === "string" && text.trim().length > 0) {
      try {
        await supabase.from("call_transcripts").insert({
          assistant_id: assistantId ?? null,
          call_id: callId ?? null,
          speaker: role ?? null,
          text,
        })
      } catch (err) {
        console.error("Failed to insert call_transcripts:", err)
      }
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Vapi webhook error:", error)
    return NextResponse.json({ error: "invalid payload" }, { status: 400 })
  }
}

