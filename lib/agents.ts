export interface Agent {
  id: string
  name: string
  avatarUrl: string
  assistantId?: string
}

// Configure via env vars, with sensible defaults
const count = Math.max(1, Number(process.env.NEXT_PUBLIC_AGENT_COUNT || 2))
const list: Agent[] = []
for (let i = 1; i <= count; i++) {
  const id = process.env[`NEXT_PUBLIC_AGENT_${i}_ID` as any] || (i === 1 ? "Lyra" : `agent-${i}`)
  const name =
    process.env[`NEXT_PUBLIC_AGENT_${i}_NAME` as any] || (i === 1 ? "Lyra AI" : `Agent ${i}`)
  const avatarUrl =
    process.env[`NEXT_PUBLIC_AGENT_${i}_AVATAR` as any] || (i === 1 ? "/avatars/lyra_square.jpeg" : "/placeholder.svg")
  const assistantId =
    process.env[`NEXT_PUBLIC_AGENT_${i}_ASSISTANT_ID` as any] ||
    (i === 1 ? process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID : undefined)
  list.push({ id, name, avatarUrl, assistantId })
}

export const agents: Agent[] = list
