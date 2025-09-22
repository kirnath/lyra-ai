"use client"

import * as React from "react"
import { HelpCircle, MicIcon, Phone } from "lucide-react"
import { subscribe as subscribeCallState } from "@/lib/call-state"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { LyraTutorialDialog } from "@/components/nixia-tutorial-dialog"

interface ChatHeaderProps {
  chatTitle: string
  messageCount?: number
}

export function ChatHeader({ chatTitle, messageCount }: ChatHeaderProps) {
  const [showTutorial, setShowTutorial] = React.useState(false)
  const showHelpButton = false
  const [calling, setCalling] = React.useState(false)
  React.useEffect(() => {
    const unsub = subscribeCallState((v: boolean) => setCalling(v))
    return () => unsub()
  }, [])

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-primary/20 px-4 bg-[hsl(var(--sidebar-background))]/80 backdrop-blur supports-[backdrop-filter]:bg-[hsl(var(--sidebar-background))]/90">
        <SidebarTrigger className="-ml-1 text-[hsl(var(--sidebar-primary))] hover:bg-primary/10" />
        <Separator orientation="vertical" className="mr-2 h-4 bg-primary/30" />

        <div className="flex items-center gap-2 flex-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-solana-purple/20 to-solana-teal/10 border border-primary/30">
            <MicIcon className="h-4 w-4 text-primary" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold bg-gradient-to-r from-solana-purple to-solana-teal bg-clip-text text-transparent">
              {chatTitle}
            </span>
            {messageCount !== undefined && messageCount > 0 && (
              <Badge className="bg-primary/15 text-primary border-primary/30 hover:bg-primary/25">{messageCount}</Badge>
            )}
          </div>
        </div>

        {showHelpButton && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="sm" onClick={() => setShowTutorial(true)} className="h-8 w-8 p-0 text-primary hover:bg-primary/10 hover:text-primary/80">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-gray-800 border-primary/30">
                <p>View tutorial & best practices</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}

        {calling && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  size="sm"
                  className="ml-2"
                  onClick={() => {
                    window.dispatchEvent(new Event("Lyra:show-call"))
                  }}
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Back to call
                </Button>
              </TooltipTrigger>
              <TooltipContent className="bg-gray-800 border-primary/30">
                <p>Show the floating call window</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
      </header>

      {/* Tutorial Dialog */}
      <LyraTutorialDialog open={showTutorial} onOpenChange={setShowTutorial} />
    </>
  )
}
