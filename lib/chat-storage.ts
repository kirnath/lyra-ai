import { supabase } from "./supabase"
import type { VoiceMessage } from "@/components/message-list"

export async function saveMessage(message: VoiceMessage, userWallet: string) {
  try {
    const { data, error } = await supabase.from("voice_messages").insert({
      id: message.id,
      user_wallet: userWallet,
      transcript: message.transcript,
      ai_response: message.aiResponse,
      duration: message.duration,
      created_at: message.timestamp.toISOString(),
    })

    if (error) {
      console.error("Error saving message:", error)
      return null
    }

    return data
  } catch (error) {
    console.error("Error saving message:", error)
    return null
  }
}

export async function loadMessages(userWallet: string): Promise<VoiceMessage[]> {
  try {
    const { data, error } = await supabase
      .from("voice_messages")
      .select("*")
      .eq("user_wallet", userWallet)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error loading messages:", error)
      return []
    }

    return data.map((row) => ({
      id: row.id,
      audioBlob: new Blob(), // We don't store audio blobs in DB
      transcript: row.transcript,
      aiResponse: row.ai_response,
      timestamp: new Date(row.created_at),
      duration: row.duration,
      isTyping: false,
    }))
  } catch (error) {
    console.error("Error loading messages:", error)
    return []
  }
}

export async function getAllUserMessages(userWallet: string): Promise<VoiceMessage[]> {
  return loadMessages(userWallet)
}
