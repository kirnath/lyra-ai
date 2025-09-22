"use client"
import { MessageSquare, Users, Coins, TrendingUp, PhoneCall } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { VoiceMessage } from "@/components/message-list"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import type { Agent } from "@/lib/agents"

interface DashboardContentProps {
  allMessages: VoiceMessage[]
  onNavClick: (navTitle: string) => void
  onSelectAgent?: (agent: Agent) => void
}

interface Props extends DashboardContentProps {
  agents?: Agent[]
}

export function DashboardContent({ allMessages, onNavClick, onSelectAgent, agents = [] }: Props) {
  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-solana-purple to-solana-teal bg-clip-text text-transparent">
          Welcome to Lyra AI
        </h1>
        <p className="text-muted-foreground">Your AI-powered voice assistant and crypto companion</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Voice Messages</p>
                <p className="text-lg font-semibold">{allMessages.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Public Chat</p>
                <p className="text-lg font-semibold">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Staking</p>
                <p className="text-lg font-semibold">Unavailable</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20 hover:border-primary/40 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Explore</p>
                <p className="text-lg font-semibold">Unavailable</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agents */}
      {agents.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-primary" />
            Select an Agent
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {agents.map((agent) => (
              <Card
                key={agent.id}
                className="border-primary/20 hover:border-primary/40 transition-all cursor-pointer group"
                onClick={() => onSelectAgent?.(agent)}
              >
                <CardContent className="p-4 flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={agent.avatarUrl} alt={agent.name} />
                    <AvatarFallback>{agent.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-medium group-hover:text-primary transition-colors">{agent.name}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {agent.assistantId ? "Ready" : "Not configured"}
                    </div>
                  </div>
                  <Button size="sm" className="bg-[hsl(var(--primary))] hover:opacity-90" variant="default">
                    Call
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {allMessages.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <Card className="border-primary/20">
            <CardContent className="p-4">
              <div className="space-y-3">
                {allMessages.slice(0, 3).map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start gap-3 p-2 rounded-lg bg-muted/50 border border-primary/10"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/30">
                      <MessageSquare className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Voice Message</p>
                      <p className="text-xs text-muted-foreground truncate">{message.transcript}</p>
                      <p className="text-xs text-muted-foreground">{message.timestamp.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                <Button variant="outline" size="sm" className="w-full border-primary/30 hover:bg-primary/10 bg-transparent" onClick={() => onNavClick("History")}>
                  View All History
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
