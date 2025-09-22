"use client"

import * as React from "react"
import { Home, Settings, User, History, Users, Coins, TrendingUp, Sparkles } from "lucide-react"
import { usePrivy } from "@privy-io/react-auth"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarFooter,
} from "@/components/ui/sidebar"

import type { VoiceMessage } from "@/components/message-list"
import { ChatHeader } from "@/components/chat-header"
import { VoiceCallView } from "@/components/voice-call-view"
import { HistoryView } from "@/components/history-view"
import { PublicChatView } from "@/components/public-chat-view"
import { StakingView } from "@/components/staking-view"
import { DashboardContent } from "@/components/dashboard-content"
import { PlaceholderView } from "@/components/placeholder-view"
import { saveMessage, loadMessages } from "@/lib/chat-storage"
import { ExploreTokensView } from "./explore-tokens-view"
import { UserMenu } from "./user-menu"
import Image from "next/image"
import { agents as configuredAgents, type Agent } from "@/lib/agents"

const navigationItems = [
  { title: "Dashboard", icon: Home, category: "main" },
  { title: "Public Chat", icon: Users, category: "social" },
  { title: "Staking", icon: Coins, category: "defi" },
  { title: "Explore Tokens", icon: TrendingUp, category: "defi" },
  { title: "History", icon: History, category: "data" },
  { title: "Settings", icon: Settings, category: "account" },
  { title: "Profile", icon: User, category: "account" },
]

export function Dashboard() {
  const { user } = usePrivy()
  const [activeNav, setActiveNav] = React.useState("Dashboard")
  const [messages, setMessages] = React.useState<VoiceMessage[]>([])
  const [allMessages, setAllMessages] = React.useState<VoiceMessage[]>([])
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [selectedAgent, setSelectedAgent] = React.useState<Agent | null>(null)

  const userWallet = user?.wallet?.address || ""

  // Load messages on component mount
  React.useEffect(() => {
    if (userWallet) {
      loadUserMessages()
    }
  }, [userWallet])

  const loadUserMessages = async () => {
    if (!userWallet) return
    setIsLoading(true)
    try {
      const savedMessages = await loadMessages(userWallet)
      setMessages(savedMessages)
      setAllMessages(savedMessages)
    } catch (error) {
      console.error("Error loading messages:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNavClick = (navTitle: string) => {
    setActiveNav(navTitle)
  }

  const handleSelectAgent = (agent: Agent) => {
    setSelectedAgent(agent)
    setActiveNav("Call")
  }

  const handleSendMessage = async (audioBlob: Blob, duration: number) => {
    setIsProcessing(true)
    try {
      const formData = new FormData()
      formData.append("audio", audioBlob, "recording.wav")

      const response = await fetch("/api/voice", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Failed to process voice message")
      }

      const { transcript, aiResponse } = await response.json()

      const newMessage: VoiceMessage = {
        id: Date.now().toString(),
        audioBlob,
        transcript,
        aiResponse,
        timestamp: new Date(),
        duration,
        isTyping: true,
      }

      setMessages((prev) => [newMessage, ...prev])
      setAllMessages((prev) => [newMessage, ...prev])

      if (userWallet) {
        await saveMessage(newMessage, userWallet)
      }
    } catch (error) {
      console.error("Error processing voice message:", error)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleTypingComplete = (messageId: string) => {
    setMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, isTyping: false } : msg)))
    setAllMessages((prev) => prev.map((msg) => (msg.id === messageId ? { ...msg, isTyping: false } : msg)))
  }

  const renderContent = () => {
    if (isLoading && activeNav === "History") {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--primary))] mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading messages...</p>
          </div>
        </div>
      )
    }

    switch (activeNav) {
      case "Call":
        return (
          <VoiceCallView
            agentName={selectedAgent?.name}
            avatarUrl={selectedAgent?.avatarUrl}
            assistantId={selectedAgent?.assistantId}
          />
        )
      case "History":
        return <HistoryView allMessages={allMessages} />
      case "Dashboard":
        return (
          <DashboardContent
            allMessages={allMessages}
            onNavClick={handleNavClick}
            onSelectAgent={handleSelectAgent}
            agents={configuredAgents}
          />
        )
      case "Settings":
        return <PlaceholderView icon={Settings} title="Settings" description="Configure your preferences" />
      case "Profile":
        return <PlaceholderView icon={User} title="User Profile" description="Manage your account" />
      case "Public Chat":
        return <PublicChatView />
      case "Staking":
        return <StakingView />
      case "Explore Tokens":
        return <ExploreTokensView />
      default:
        return null
    }
  }

  const getNavItemsByCategory = (category: string) => {
    return navigationItems.filter((item) => item.category === category)
  }

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar-background))]/95 backdrop-blur-sm">
        <SidebarHeader className="border-b border-[hsl(var(--sidebar-border))] bg-gradient-to-r from-solana-purple/10 to-solana-teal/5">
          <div className="flex items-center gap-3 px-4 py-4">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-solana-purple to-solana-teal shadow-lg">
              <Image src="/lyra_ai.png" alt="Lyra AI" width={24} height={24} className="rounded-lg" />
              <div className="absolute -top-1 -right-1 h-3 w-3 bg-solana-green rounded-full border-2 border-black animate-pulse"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-gradient-to-r from-solana-purple to-solana-teal bg-clip-text text-transparent">
                Lyra AI
              </span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-primary" />
                AI Dashboard
              </span>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="px-2 py-4">
          {/* Main Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-primary font-semibold text-xs uppercase tracking-wider mb-2">
              Main
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {getNavItemsByCategory("main").map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={activeNav === item.title}
                      onClick={() => handleNavClick(item.title)}
                      className={`relative group transition-all duration-200 rounded-lg ${
                        activeNav === item.title
                          ? "bg-gradient-to-r from-solana-purple/20 to-solana-teal/10 border border-primary/30 text-primary shadow-lg"
                          : "hover:bg-primary/10 hover:border-primary/20 border border-transparent"
                      }`}
                    >
                      <button className="flex items-center gap-3 w-full px-3 py-2">
                        <item.icon className={`h-4 w-4 transition-colors ${activeNav === item.title ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`} />
                        <span className={`font-medium transition-colors ${activeNav === item.title ? "text-primary" : "group-hover:text-primary"}`}>
                          {item.title}
                        </span>
                        
                        {activeNav === item.title && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-solana-purple to-solana-teal rounded-r-full" />
                        )}
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Social Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-primary font-semibold text-xs uppercase tracking-wider mb-2">
              Social
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {getNavItemsByCategory("social").map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={activeNav === item.title}
                      onClick={() => handleNavClick(item.title)}
                      className={`
                        relative group transition-all duration-200 rounded-lg ${
                          activeNav === item.title
                            ? "bg-gradient-to-r from-solana-purple/20 to-solana-teal/10 border border-primary/30 text-primary shadow-lg"
                            : "hover:bg-primary/10 hover:border-primary/20 border border-transparent"
                        }`}
                    >
                      <button className="flex items-center gap-3 w-full px-3 py-2">
                        <item.icon
                          className={`h-4 w-4 transition-colors ${activeNav === item.title ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`}
                        />
                        <span
                          className={`font-medium transition-colors ${activeNav === item.title ? "text-primary" : "group-hover:text-primary"}`}
                        >
                          {item.title}
                        </span>
                        {activeNav === item.title && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-solana-purple to-solana-teal rounded-r-full" />
                        )}
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* DeFi Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-primary font-semibold text-xs uppercase tracking-wider mb-2">
              DeFi
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {getNavItemsByCategory("defi").map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={activeNav === item.title}
                      onClick={() => handleNavClick(item.title)}
                      className={`
                        relative group transition-all duration-200 rounded-lg ${
                          activeNav === item.title
                            ? "bg-gradient-to-r from-solana-purple/20 to-solana-teal/10 border border-primary/30 text-primary shadow-lg"
                            : "hover:bg-primary/10 hover:border-primary/20 border border-transparent"
                        }`}
                    >
                      <button className="flex items-center gap-3 w-full px-3 py-2">
                        <item.icon className={`h-4 w-4 transition-colors ${activeNav === item.title ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`} />
                        <span className={`font-medium transition-colors ${activeNav === item.title ? "text-primary" : "group-hover:text-primary"}`}>
                          {item.title}
                        </span>
                        {activeNav === item.title && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-solana-purple to-solana-teal rounded-r-full" />
                        )}
                      </button>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Data & Account Navigation */}
          <SidebarGroup>
            <SidebarGroupLabel className="text-primary font-semibold text-xs uppercase tracking-wider mb-2">
              Account
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {getNavItemsByCategory("data")
                  .concat(getNavItemsByCategory("account"))
                  .map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={activeNav === item.title}
                        onClick={() => handleNavClick(item.title)}
                        className={`relative group transition-all duration-200 rounded-lg ${
                          activeNav === item.title
                            ? "bg-gradient-to-r from-solana-purple/20 to-solana-teal/10 border border-primary/30 text-primary shadow-lg"
                            : "hover:bg-primary/10 hover:border-primary/20 border border-transparent"
                        }`}
                      >
                        <button className="flex items-center gap-3 w-full px-3 py-2">
                          <item.icon
                            className={`h-4 w-4 transition-colors ${activeNav === item.title ? "text-primary" : "text-muted-foreground group-hover:text-primary"}`}
                          />
                          <span
                            className={`font-medium transition-colors ${activeNav === item.title ? "text-primary" : "group-hover:text-primary"}`}
                          >
                            {item.title}
                          </span>
                          {activeNav === item.title && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-solana-purple to-solana-teal rounded-r-full" />
                          )}
                        </button>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-[hsl(var(--sidebar-border))] p-4">
          <div className="flex items-center gap-3">
            <UserMenu />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {userWallet ? `${userWallet.slice(0, 6)}...${userWallet.slice(-4)}` : "Not connected"}
              </p>
              <p className="text-xs text-muted-foreground">Solana Wallet</p>
            </div>
            <div className="h-2 w-2 bg-solana-green rounded-full animate-pulse"></div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset>
        <ChatHeader chatTitle={activeNav === "Call" ? (selectedAgent?.name || "Call") : activeNav} messageCount={allMessages.length} />
        {renderContent()}
      </SidebarInset>

      
    </SidebarProvider>
  )
}
