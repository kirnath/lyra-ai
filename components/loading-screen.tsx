"use client"

import { MessageSquare } from "lucide-react"

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-primary-foreground animate-pulse border border-primary/50 glow-brand">
            <MessageSquare className="h-8 w-8" />
          </div>
        </div>
        <div>
          <h2 className="text-xl font-semibold bg-gradient-to-r from-solana-purple to-solana-teal bg-clip-text text-transparent">
            Loading Lyra AI
          </h2>
          <p className="text-muted-foreground">Initializing your experience...</p>
        </div>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--primary))]"></div>
        </div>
      </div>
    </div>
  )
}
