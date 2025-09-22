"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { VoiceRecorder } from "@/components/voice-recorder"
import { MessageList, type VoiceMessage } from "@/components/message-list"

interface VoiceChatViewProps {
  messages: VoiceMessage[]
  onSendMessage: (audioBlob: Blob, duration: number) => Promise<void>
  onTypingComplete: (messageId: string) => void
  isProcessing: boolean
}

export function VoiceChatView({ messages, onSendMessage, onTypingComplete, isProcessing }: VoiceChatViewProps) {
  // Deprecated: kept for reference. The app now uses realtime voice via Vapi.
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <Card className="border-yellow-500/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Legacy Text Chat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground mb-3">
            This text-based voice chat is deprecated. Use the new Realtime Voice Call instead.
          </div>
        </CardContent>
      </Card>

      <VoiceRecorder onSendMessage={onSendMessage} isProcessing={isProcessing} />

      <Card className="flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Current Conversation</CardTitle>
        </CardHeader>
        <CardContent>
          <MessageList messages={messages} onTypingComplete={onTypingComplete} />
        </CardContent>
      </Card>
    </div>
  )
}
