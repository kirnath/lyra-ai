Lyra AI Dashboard — Realtime Voice (Vapi)

Overview
- This app now supports realtime, phone-like conversations powered by Vapi.ai.
- The legacy text-based voice chat (OpenAI STT + chat) is deprecated. The sidebar entry “Lyra Call” now opens a realtime call UI.

Setup
1) Install deps and run dev
   - pnpm install
   - pnpm dev

2) Required environment variables
   - NEXT_PUBLIC_VAPI_PUBLIC_KEY=pk_...         # From Vapi dashboard (public web key)
   - NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_...     # Your Vapi assistant ID to call
   - (existing) NEXT_PUBLIC_PRIVY_APP_ID, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
   - For token charts: NEXT_PUBLIC_MOBULA_API_KEY

Optional/legacy (safe to remove if not used anymore)
   - OPENAI_API_KEY, BIRDEYE_API_KEY, SOLANA_TRACKER_API, MORALIS_API_KEY

Using the Call UI
- Open the app, authenticate via Privy, then click “Lyra Call”.
- Click “Start Call” to connect via the Vapi Web SDK (WebRTC). Click “End Call” to hang up.

Production Notes
- If you want PSTN/phone numbers, configure the phone and routing inside the Vapi dashboard. You can also add a webhook endpoint in this app to capture transcripts and events into Supabase.
- The code loads the Vapi Web SDK from CDN. No server secret is required on the client; only the public key and assistant ID are used.

Deprecations
- components/voice-recorder.tsx is legacy and no longer used by “Lyra Call”. You can safely remove it once you’re done migrating.

Webhooks (Optional)
- Configure Vapi to POST call events to: /api/vapi/webhook
- Recommended Supabase tables (SQL to create):
  - call_events(id uuid default gen_random_uuid() primary key, assistant_id text, call_id text, event_type text, role text, content text, created_at timestamptz default now(), raw jsonb)
  - call_transcripts(id uuid default gen_random_uuid() primary key, assistant_id text, call_id text, speaker text, text text, created_at timestamptz default now())
