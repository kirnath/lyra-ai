"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PhoneOff, Mic, MicOff, Bell, BellOff } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

function formatDuration(ms: number) {
  const totalSec = Math.floor(ms / 1000)
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

interface CallPopupProps {
  open: boolean
  onEnd: () => void
  durationMs: number
  statusText?: string
  agentName?: string
  avatarUrl?: string
  muted?: boolean
  onToggleMute?: () => void
  inputLevel?: number // 0..1 mic level
  agentSpeaking?: boolean
  isRinging?: boolean
  ringMuted?: boolean
  onToggleRingMute?: () => void
}

export function CallPopup({ open, onEnd, durationMs, statusText = "On Call", agentName = "Lyra AI", avatarUrl = "/avatars/lyra_square.jpeg", muted = false, onToggleMute, inputLevel = 0, agentSpeaking = false, isRinging = false, ringMuted = false, onToggleRingMute }: CallPopupProps) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" />
      <Card className="relative w-full max-w-xl shadow-2xl border-primary/30 bg-[hsl(var(--background))]/95 backdrop-blur supports-[backdrop-filter]:bg-[hsl(var(--background))]/80">
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center gap-5">
            <div className="relative">
              <Avatar className={`h-24 w-24 border ${agentSpeaking ? "border-solana-green animate-pulse" : "border-primary/30"}`}>
                <AvatarImage src={avatarUrl} alt={agentName} />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-solana-green border-2 border-black"></span>
            </div>
            <div className="w-full">
              <div className="flex items-center justify-center gap-2">
                <p className="text-xl font-semibold truncate max-w-[22rem]">{agentName}</p>
                <Badge className={`bg-primary/15 text-primary border-primary/30 ${isRinging ? "animate-pulse" : ""}`}>{statusText}</Badge>
              </div>
              <div className="flex items-center justify-center gap-3 mt-1 text-sm text-muted-foreground">
                <p>Duration: {formatDuration(durationMs)}</p>
                {isRinging && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-primary/30 hover:bg-primary/10"
                    onClick={onToggleRingMute}
                    aria-label={ringMuted ? "Unmute ringtone" : "Mute ringtone"}
                  >
                    {ringMuted ? <BellOff className="h-3.5 w-3.5" /> : <Bell className="h-3.5 w-3.5" />}
                    {ringMuted ? "Ringtone Off" : "Ringtone On"}
                  </button>
                )}
              </div>
            </div>

            {/* Volume meter */}
            <div className="flex items-end gap-1 h-8">
              {Array.from({ length: 14 }).map((_, i) => {
                const h = Math.max(1, Math.round(inputLevel * 28) - i * 2)
                const active = h > 1
                return (
                  <span
                    key={i}
                    className={`w-1.5 rounded-sm ${active ? "bg-solana-green" : "bg-zinc-700"}`}
                    style={{ height: `${Math.min(28, Math.max(2, h))}px` }}
                  />
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-4 mt-2">
              <Button variant="outline" size="lg" className={`border-primary/30 ${muted ? "opacity-70" : ""}`} onClick={onToggleMute}>
                {muted ? <MicOff className="h-5 w-5 mr-2" /> : <Mic className="h-5 w-5 mr-2" />}
                {muted ? "Unmute" : "Mute"}
              </Button>
              <Button variant="destructive" size="lg" onClick={onEnd}>
                <PhoneOff className="h-5 w-5 mr-2" />
                End Call
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
