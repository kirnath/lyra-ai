"use client"

import { ScrollArea } from "@/components/ui/scroll-area"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Users, Send, MessageCircle } from "lucide-react"
import * as React from "react"
import { usePrivy } from "@privy-io/react-auth"
import { PublicChatService, type PublicMessage, type OnlineUser } from "@/lib/public-chat"
import { useToast } from "@/hooks/use-toast"

export function PublicChatView() {
  const { user } = usePrivy()
  const { toast } = useToast()
  const [messages, setMessages] = React.useState<PublicMessage[]>([])
  const [onlineUsers, setOnlineUsers] = React.useState<OnlineUser[]>([])
  const [newMessage, setNewMessage] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSending, setIsSending] = React.useState(false)

  const chatService = React.useRef(new PublicChatService())
  const scrollAreaRef = React.useRef<HTMLDivElement>(null)

  const userWallet = user?.wallet?.address || ""
  const username = userWallet ? `${userWallet.slice(0, 6)}...${userWallet.slice(-4)}` : "Anonymous"

  // Load initial data and set up subscriptions
  React.useEffect(() => {
    if (!userWallet) return

    const initializeChat = async () => {
      setIsLoading(true)

      // Load initial messages and users
      const [initialMessages, initialUsers] = await Promise.all([
        chatService.current.getMessages(),
        chatService.current.getOnlineUsers(),
      ])

      setMessages(initialMessages)
      setOnlineUsers(initialUsers)

      // Set user as online
      await chatService.current.setUserOnline(userWallet, username)

      setIsLoading(false)
    }

    initializeChat()

    // Subscribe to new messages
    const messageChannel = chatService.current.subscribeToMessages((newMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev
        return [...prev, newMessage]
      })

      // Auto-scroll to bottom when new message arrives
      setTimeout(() => {
        if (scrollAreaRef.current) {
          const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
          if (scrollContainer) {
            scrollContainer.scrollTop = scrollContainer.scrollHeight
          }
        }
      }, 100)
    })

    // Subscribe to online users changes
    const usersChannel = chatService.current.subscribeToOnlineUsers(
      (user) => {
        setOnlineUsers((prev) => {
          const existing = prev.find((u) => u.user_wallet === user.user_wallet)
          if (existing) {
            return prev.map((u) => (u.user_wallet === user.user_wallet ? user : u))
          }
          return [...prev, user]
        })
      },
      (user) => {
        setOnlineUsers((prev) => prev.filter((u) => u.user_wallet !== user.user_wallet))
      },
    )

    // Cleanup function
    return () => {
      chatService.current.setUserOffline(userWallet)
      chatService.current.unsubscribe()
      if (messageChannel) {
        messageChannel.unsubscribe()
      }
      if (usersChannel) {
        usersChannel.unsubscribe()
      }
    }
  }, [userWallet, username])

  // Set user offline when component unmounts or user changes
  React.useEffect(() => {
    return () => {
      if (userWallet) {
        chatService.current.setUserOffline(userWallet)
      }
    }
  }, [userWallet])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !userWallet || isSending) return

    setIsSending(true)
    try {
      const result = await chatService.current.sendMessage(userWallet, username, newMessage.trim())

      if (result) {
        // Optimistically append so you see your message immediately
        setMessages((prev) => [...prev, result])
        setNewMessage("")
        // Scroll to bottom
        setTimeout(() => {
          if (scrollAreaRef.current) {
            const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
            if (scrollContainer) {
              // @ts-ignore
              scrollContainer.scrollTop = scrollContainer.scrollHeight
            }
          }
        }, 50)
      } else {
        toast({
          title: "Error",
          description: "Failed to send message. Please try again.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error sending message:", error)
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const isOwnMessage = (message: PublicMessage) => {
    return message.user_wallet === userWallet
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full gap-4 p-4">
      {/* Chat Area */}
      <div className="flex-1 flex flex-col gap-4">
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <MessageCircle className="h-4 w-4" />
              Public Chat
              <Badge variant="secondary">{messages.length} messages</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col h-[calc(100vh-300px)]">
            <ScrollArea className="flex-1 pr-4" ref={scrollAreaRef}>
              <div className="space-y-3">
                {messages.map((message) => (
                  <div key={message.id} className="flex items-start gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-xs">{message.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-medium ${isOwnMessage(message) ? "text-blue-400" : ""}`}>
                          {isOwnMessage(message) ? "You" : message.username}
                        </span>
                        <div className="h-2 w-2 bg-green-500 rounded-full" />
                        <span className="text-xs text-muted-foreground">{formatTime(message.created_at)}</span>
                      </div>
                      <p className="text-sm text-muted-foreground break-words">{message.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="flex gap-2 mt-4">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
                disabled={isSending}
                maxLength={500}
              />
              <Button onClick={handleSendMessage} size="sm" disabled={!newMessage.trim() || isSending}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Online Users Sidebar */}
      <Card className="w-64">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4" />
            Online Users
            <Badge variant="secondary">{onlineUsers.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-300px)]">
            <div className="space-y-2">
              {onlineUsers.map((user) => (
                <div key={user.user_wallet} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">{user.username.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span
                    className={`text-sm flex-1 ${user.user_wallet === userWallet ? "text-blue-400 font-medium" : ""}`}
                  >
                    {user.user_wallet === userWallet ? "You" : user.username}
                  </span>
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                </div>
              ))}
              {onlineUsers.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-4">No users online</div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}
