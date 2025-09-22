import { supabase } from "./supabase"
import type { RealtimeChannel } from "@supabase/supabase-js"

export interface PublicMessage {
  id: string
  user_wallet: string
  username: string
  message: string
  created_at: string
}

export interface OnlineUser {
  user_wallet: string
  username: string
  last_seen: string
  is_online: boolean
}

export class PublicChatService {
  private channel: RealtimeChannel | null = null

  async sendMessage(userWallet: string, username: string, message: string) {
    try {
      const { data, error } = await supabase
        .from("public_messages")
        .insert({
          user_wallet: userWallet,
          username: username,
          message: message,
        })
        .select()

      if (error) {
        console.error("Error sending message:", error)
        return null
      }

      return data[0]
    } catch (error) {
      console.error("Error sending message:", error)
      return null
    }
  }

  async getMessages(limit = 50): Promise<PublicMessage[]> {
    try {
      const { data, error } = await supabase
        .from("public_messages")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit)

      if (error) {
        console.error("Error fetching messages:", error)
        return []
      }

      return data.reverse() // Reverse to show oldest first
    } catch (error) {
      console.error("Error fetching messages:", error)
      return []
    }
  }

  async setUserOnline(userWallet: string, username: string) {
    try {
      const { error } = await supabase.from("online_users").upsert({
        user_wallet: userWallet,
        username: username,
        last_seen: new Date().toISOString(),
        is_online: true,
      })

      if (error) {
        console.error("Error setting user online:", error)
      }
    } catch (error) {
      console.error("Error setting user online:", error)
    }
  }

  async setUserOffline(userWallet: string) {
    try {
      const { error } = await supabase
        .from("online_users")
        .update({
          is_online: false,
          last_seen: new Date().toISOString(),
        })
        .eq("user_wallet", userWallet)

      if (error) {
        console.error("Error setting user offline:", error)
      }
    } catch (error) {
      console.error("Error setting user offline:", error)
    }
  }

  async getOnlineUsers(): Promise<OnlineUser[]> {
    try {
      const { data, error } = await supabase.from("online_users").select("*").eq("is_online", true).order("username")

      if (error) {
        console.error("Error fetching online users:", error)
        return []
      }

      return data
    } catch (error) {
      console.error("Error fetching online users:", error)
      return []
    }
  }

  subscribeToMessages(onMessage: (message: PublicMessage) => void) {
    this.channel = supabase
      .channel("public_messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "public_messages",
        },
        (payload) => {
          onMessage(payload.new as PublicMessage)
        },
      )
      .subscribe()

    return this.channel
  }

  subscribeToOnlineUsers(onUserOnline: (user: OnlineUser) => void, onUserOffline: (user: OnlineUser) => void) {
    const channel = supabase
      .channel("online_users")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "online_users",
        },
        (payload) => {
          onUserOnline(payload.new as OnlineUser)
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "online_users",
        },
        (payload) => {
          const user = payload.new as OnlineUser
          if (user.is_online) {
            onUserOnline(user)
          } else {
            onUserOffline(user)
          }
        },
      )
      .subscribe()

    return channel
  }

  unsubscribe() {
    if (this.channel) {
      supabase.removeChannel(this.channel)
      this.channel = null
    }
  }
}
