"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Clock } from "lucide-react"
import type { VoiceMessage } from "@/components/message-list"

interface HistoryViewProps {
  allMessages: VoiceMessage[]
}

export function HistoryView({ allMessages }: HistoryViewProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const groupedByDate = allMessages.reduce(
    (groups, message) => {
      const date = message.timestamp.toDateString()
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(message)
      return groups
    },
    {} as Record<string, VoiceMessage[]>,
  )

  if (allMessages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No conversation history yet</p>
          <p className="text-sm text-muted-foreground">Start a voice chat to see your history here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">Conversation History</h2>
        <p className="text-sm text-muted-foreground">{allMessages.length} total messages across all conversations</p>
      </div>

      <ScrollArea className="h-[calc(100vh-200px)]">
        <div className="space-y-6">
          {Object.entries(groupedByDate)
            .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
            .map(([date, messages]) => (
              <div key={date}>
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-medium">{date}</h3>
                  <Badge variant="secondary">{messages.length} messages</Badge>
                </div>

                <div className="space-y-3">
                  {messages
                    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
                    .map((message) => (
                      <Card key={message.id} className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-sm">{message.timestamp.toLocaleTimeString()}</CardTitle>
                            <Badge variant="outline">{formatTime(message.duration)}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <div className="bg-blue-500/10 border border-blue-500/20 p-2 rounded text-sm">
                            <span className="text-blue-400 font-medium">You: </span>
                            {message.transcript}
                          </div>
                          <div className="bg-green-500/10 border border-green-500/20 p-2 rounded text-sm">
                            <span className="text-green-400 font-medium">AI: </span>
                            {message.aiResponse}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            ))}
        </div>
      </ScrollArea>
    </div>
  )
}
