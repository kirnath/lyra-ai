"use client"

import * as React from "react"
import { Phone, PhoneOff, Waves } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useVapi } from "@/hooks/use-vapi"
import { CallPopup } from "@/components/call-popup"

function formatDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  return [h, m, s]
    .map((v, i) => (i === 0 ? String(v) : String(v).padStart(2, "0")))
    .join(":")
}

interface VoiceCallViewProps {
  agentName?: string
  avatarUrl?: string
  assistantId?: string
}

export function VoiceCallView({ agentName = "Lyra AI", avatarUrl = "/avatars/lyra_square.jpeg", assistantId }: VoiceCallViewProps) {
  const [error, setError] = React.useState<string | null>(null)
  const [statusText, setStatusText] = React.useState("Idle")
  const ringRef = React.useRef<HTMLAudioElement | null>(null)
  const [ringMuted, setRingMuted] = React.useState(false)
  const { ready, status, isCalling, startCall, endCall, callDurationMs, muted, toggleMute, inputLevel, agentSpeaking, assistantId: effectiveAssistantId, publicKey } = useVapi({
    assistantId,
    onStatusChange: (s) => setStatusText(s),
    onError: (err) => setError(err instanceof Error ? err.message : String(err)),
  })

  const missingEnv = !publicKey || !effectiveAssistantId

  // Play ringtone while connecting
  React.useEffect(() => {
    const shouldRing = status === "connecting" && !isCalling
    if (shouldRing) {
      if (!ringRef.current) {
        ringRef.current = new Audio("/audio/phone-ring.mp3")
        ringRef.current.loop = true
        ringRef.current.preload = "auto"
        ringRef.current.volume = ringMuted ? 0 : 0.6
      }
      // Update volume on each transition as well
      ringRef.current.volume = ringMuted ? 0 : 0.6
      ringRef.current.play().catch(() => {})
    } else if (ringRef.current) {
      try {
        ringRef.current.pause()
        ringRef.current.currentTime = 0
      } catch {}
    }
    return () => {
      if (ringRef.current) {
        try {
          ringRef.current.pause()
        } catch {}
        ringRef.current.currentTime = 0
      }
    }
  }, [status, isCalling, ringMuted])

  const displayStatus = isCalling ? "On Call" : status === "connecting" ? "Ringing" : statusText
  const isRinging = status === "connecting" && !isCalling

  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Waves className="h-4 w-4" />
            Realtime Voice Call
            <Badge variant={isCalling ? "default" : "secondary"}>{displayStatus}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {missingEnv && (
            <div className="mb-4 text-sm text-muted-foreground">
              Missing config. Set <code className="font-mono">NEXT_PUBLIC_VAPI_PUBLIC_KEY</code> and either pass an
              <code className="font-mono"> assistantId</code> or set
              <code className="font-mono"> NEXT_PUBLIC_VAPI_ASSISTANT_ID</code> to enable calling.
            </div>
          )}

          {error && <div className="mb-3 text-sm text-destructive">{error}</div>}

          <div className="flex items-center gap-3">
            {!isCalling ? (
              <Button size="lg" className="bg-[hsl(var(--primary))] hover:opacity-90" disabled={!ready || missingEnv} onClick={startCall}>
                <Phone className="h-4 w-4 mr-2" />
                Start Call
              </Button>
            ) : (
              <Button size="lg" variant="destructive" onClick={endCall}>
                <PhoneOff className="h-4 w-4 mr-2" />
                End Call
              </Button>
            )}

            <div className="text-sm text-muted-foreground">{isCalling ? `Duration: ${formatDuration(callDurationMs)}` : displayStatus}</div>
          </div>
        </CardContent>
      </Card>

      {/* Floating mini call popup */}
      <CallPopup
        open={isCalling || status === "connecting"}
        onEnd={endCall}
        durationMs={callDurationMs}
        statusText={displayStatus}
        agentName={agentName}
        avatarUrl={avatarUrl}
        muted={muted}
        onToggleMute={toggleMute}
        inputLevel={inputLevel}
        agentSpeaking={agentSpeaking}
        isRinging={isRinging}
        ringMuted={ringMuted}
        onToggleRingMute={() => setRingMuted((v) => !v)}
      />
    </div>
  )
}
