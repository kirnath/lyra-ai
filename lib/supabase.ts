import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

export type Database = {
  public: {
    Tables: {
      voice_messages: {
        Row: {
          id: string
          user_wallet: string
          transcript: string
          ai_response: string
          duration: number
          created_at: string
        }
        Insert: {
          id?: string
          user_wallet: string
          transcript: string
          ai_response: string
          duration: number
          created_at?: string
        }
        Update: {
          id?: string
          user_wallet?: string
          transcript?: string
          ai_response?: string
          duration?: number
          created_at?: string
        }
      }
      public_messages: {
        Row: {
          id: string
          user_wallet: string
          username: string
          message: string
          created_at: string
        }
        Insert: {
          id?: string
          user_wallet: string
          username: string
          message: string
          created_at?: string
        }
        Update: {
          id?: string
          user_wallet?: string
          username?: string
          message?: string
          created_at?: string
        }
      }
      online_users: {
        Row: {
          user_wallet: string
          username: string
          last_seen: string
          is_online: boolean
        }
        Insert: {
          user_wallet: string
          username: string
          last_seen?: string
          is_online?: boolean
        }
        Update: {
          user_wallet?: string
          username?: string
          last_seen?: string
          is_online?: boolean
        }
      }
      call_events: {
        Row: {
          id?: string
          assistant_id: string | null
          call_id: string | null
          event_type: string | null
          role: string | null
          content: string | null
          raw: any
          created_at: string
        }
        Insert: {
          id?: string
          assistant_id?: string | null
          call_id?: string | null
          event_type?: string | null
          role?: string | null
          content?: string | null
          raw?: any
          created_at?: string
        }
        Update: {
          id?: string
          assistant_id?: string | null
          call_id?: string | null
          event_type?: string | null
          role?: string | null
          content?: string | null
          raw?: any
          created_at?: string
        }
      }
      call_transcripts: {
        Row: {
          id?: string
          assistant_id: string | null
          call_id: string | null
          speaker: string | null
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          assistant_id?: string | null
          call_id?: string | null
          speaker?: string | null
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          assistant_id?: string | null
          call_id?: string | null
          speaker?: string | null
          text?: string
          created_at?: string
        }
      }
    }
  }
}
