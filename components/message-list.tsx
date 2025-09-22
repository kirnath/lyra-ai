"use client"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TypingText } from "@/components/typing-text"
import { Avatar, AvatarFallback } from "./ui/avatar"
import remarkGfm from "remark-gfm"

import ReactMarkdown from "react-markdown"

export interface VoiceMessage {
  id: string
  audioBlob: Blob
  transcript: string
  aiResponse: string
  timestamp: Date
  duration: number
  isTyping?: boolean
}

interface MessageListProps {
  messages: VoiceMessage[]
  onTypingComplete?: (messageId: string) => void
}

export function MessageList({ messages, onTypingComplete }: MessageListProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
        No messages yet. Start by recording a voice message!
      </div>
    )
  }

  return (
    <ScrollArea className="h-full pr-4">
      <div className="space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="space-y-3">
            {/* User message aligned to right */}
            <div className="flex justify-end">
              <div className="max-w-[70%] bg-primary/15 border border-primary/30 p-3 rounded-lg">
                <p className="text-xs font-medium mb-1 text-primary">You:</p>
                <p className="text-sm">{message.transcript}</p>
              </div>
            </div>

            {/* AI response aligned to left */}
            <div className="flex justify-start">
              <div className="flex items-start gap-3 max-w-[80%]">
                <Avatar className="h-8 w-8 border border-primary/30">
                  <AvatarFallback className="text-xs bg-primary/15 text-primary border border-primary/30">NI</AvatarFallback>
                </Avatar>
                <div className="bg-muted/50 border border-primary/20 p-3 rounded-lg flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-primary">Lyra AI</span>
                    <span className="text-xs text-muted-foreground">{message.timestamp.toLocaleTimeString()}</span>
                  </div>
                  <div className="text-sm">
                    {message.isTyping ? (
                      <TypingText
                        text={message.aiResponse}
                        speed={20}
                        onComplete={() => onTypingComplete?.(message.id)}
                      />
                    ) : (
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.aiResponse}</ReactMarkdown>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
