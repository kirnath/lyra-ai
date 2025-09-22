"use client"

import * as React from "react"
import Vapi from "@vapi-ai/web"
import { setCallingState } from "@/lib/call-state"

type VapiStatus =
  | "idle"
  | "ready"
  | "connecting"
  | "connected"
  | "disconnected"
  | "error"

interface UseVapiOptions {
  onStatusChange?: (status: VapiStatus) => void
  onMessage?: (msg: any) => void
  onError?: (err: unknown) => void
  assistantId?: string
}

/**
 * Lightweight hook to load the Vapi Web SDK from CDN and manage a simple call lifecycle.
 * Requires NEXT_PUBLIC_VAPI_PUBLIC_KEY and NEXT_PUBLIC_VAPI_ASSISTANT_ID env vars.
 */
export function useVapi({ onStatusChange, onMessage, onError, assistantId: overrideAssistantId }: UseVapiOptions = {}) {
  const [status, setStatus] = React.useState<VapiStatus>("ready")
  const [isCalling, setIsCalling] = React.useState(false)
  const vapiRef = React.useRef<any>(null)
  const startedAtRef = React.useRef<number | null>(null)
  const [durationMs, setDurationMs] = React.useState(0)
  const [muted, setMuted] = React.useState(false)
  const [inputLevel, setInputLevel] = React.useState(0)
  const [agentSpeaking, setAgentSpeaking] = React.useState(false)
  const inputAnalyserRef = React.useRef<{
    ctx: AudioContext
    analyser: AnalyserNode
    src: MediaStreamAudioSourceNode
    stream: MediaStream
    raf?: number
  } | null>(null)
  const agentSpeakTimeout = React.useRef<any>(null)

  const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY
  const envAssistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID
  const assistantId = overrideAssistantId || envAssistantId

  const updateStatus = (s: VapiStatus) => {
    setStatus(s)
    onStatusChange?.(s)
  }

  // No loader needed; package is statically imported in client bundle

  const startCall = React.useCallback(async () => {
    try {
      if (!publicKey || !assistantId) {
        throw new Error("Missing NEXT_PUBLIC_VAPI_PUBLIC_KEY or NEXT_PUBLIC_VAPI_ASSISTANT_ID")
      }
      updateStatus("connecting")
      // Create or re-use instance
      if (!vapiRef.current) {
        vapiRef.current = new Vapi(publicKey)
        // Attach listeners once
        try {
          vapiRef.current.on("call-start", () => {
            startedAtRef.current = Date.now()
            updateStatus("connected")
          })
          vapiRef.current.on("call-end", () => {
            setIsCalling(false)
            updateStatus("disconnected")
          })
          vapiRef.current.on("message", (m: any) => onMessage?.(m))
        } catch (_) {
          // Swallow if API differs
        }
      }

      const vapi = vapiRef.current

      // Attempt to subscribe to basic events if present
      try {
        vapi.on?.("message", (m: any) => onMessage?.(m))
        vapi.on?.("status", (s: string) => {
          // map to our statuses and calling state
          if (s === "connected") {
            updateStatus("connected")
          }
          if (s === "disconnected" || s === "ended" || s === "hangup") {
            setIsCalling(false)
            setCallingState(false)
            updateStatus("disconnected")
          }
        })
      } catch {
        // no-op if API differs
      }

      await vapi.start?.(assistantId)
      setIsCalling(true)
      setCallingState(true)
      // call-start listener will set timestamps/status
    } catch (err) {
      onError?.(err)
      updateStatus("error")
      setIsCalling(false)
      setCallingState(false)
    }
  }, [publicKey, assistantId, onError, onMessage])

  const endCall = React.useCallback(async () => {
    try {
      const vapi = vapiRef.current
      await vapi?.stop?.()
    } catch (err) {
      onError?.(err)
    } finally {
      setIsCalling(false)
      setCallingState(false)
      updateStatus("disconnected")
    }
  }, [onError])

  // Tick duration while on call
  React.useEffect(() => {
    let id: any
    if (isCalling && startedAtRef.current) {
      // update once immediately to avoid initial 0
      setDurationMs(Date.now() - startedAtRef.current)
      id = setInterval(() => {
        if (startedAtRef.current) setDurationMs(Date.now() - startedAtRef.current)
      }, 1000)
    } else {
      setDurationMs(0)
    }
    return () => {
      if (id) clearInterval(id)
    }
  }, [isCalling, status])

  // Start mic analyser when on call (for volume meter)
  React.useEffect(() => {
    const startAnalyser = async () => {
      if (inputAnalyserRef.current) return
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        })
        const Ctx: any = (window as any).AudioContext || (window as any).webkitAudioContext
        const ctx: AudioContext = new Ctx()
        await ctx.resume().catch(() => {})
        const src = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 512
        src.connect(analyser)

        const buf = new Uint8Array(analyser.frequencyBinCount)
        const tick = () => {
          analyser.getByteTimeDomainData(buf)
          // RMS
          let sum = 0
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128
            sum += v * v
          }
          const rms = Math.sqrt(sum / buf.length)
          const target = Math.min(1, Math.max(0, rms * 2))
          // Smooth updates to avoid jitter
          setInputLevel((prev) => prev * 0.6 + target * 0.4)
          inputAnalyserRef.current!.raf = requestAnimationFrame(tick)
        }
        inputAnalyserRef.current = { ctx, analyser, src, stream }
        tick()
      } catch {
        // ignore if cannot access mic
      }
    }

    const stopAnalyser = () => {
      const ref = inputAnalyserRef.current
      if (!ref) return
      if (ref.raf) cancelAnimationFrame(ref.raf)
      ref.stream.getTracks().forEach((t) => t.stop())
      ref.ctx.close()
      inputAnalyserRef.current = null
      setInputLevel(0)
    }

    if (isCalling) startAnalyser()
    else stopAnalyser()

    return () => stopAnalyser()
  }, [isCalling])

  // Heuristic: mark agent speaking when assistant messages arrive
  const handleMessage = React.useCallback(
    (m: any) => {
      try {
        onMessage?.(m)
      } catch {}
      const role = m?.role
      if (role === "assistant") {
        setAgentSpeaking(true)
        if (agentSpeakTimeout.current) clearTimeout(agentSpeakTimeout.current)
        agentSpeakTimeout.current = setTimeout(() => setAgentSpeaking(false), 1200)
      }
    },
    [onMessage],
  )

  // Attach listeners once
  React.useEffect(() => {
    const v = vapiRef.current
    if (!v) return
    const onStart = () => {
      startedAtRef.current = Date.now()
      updateStatus("connected")
    }
    const onEnd = () => {
      setIsCalling(false)
      setCallingState(false)
      updateStatus("disconnected")
    }
    v.on("call-start", onStart)
    v.on("call-end", onEnd)
    v.on("message", handleMessage)
    return () => {
      try {
        v.off?.("call-start", onStart)
        v.off?.("call-end", onEnd)
        v.off?.("message", handleMessage)
      } catch {}
    }
  }, [handleMessage])

  const toggleMute = React.useCallback(async () => {
    const v = vapiRef.current
    if (!v) return
    try {
      const next = !muted
      // Try common method names gracefully
      if (typeof v.setMuted === "function") await v.setMuted(next)
      else if (typeof v.mute === "function" && next) await v.mute()
      else if (typeof v.unmute === "function" && !next) await v.unmute()
      else if (typeof v.toggleMute === "function") await v.toggleMute()
      setMuted(next)
    } catch (e) {
      // If SDK doesn't support, just flip UI state
      setMuted((m) => !m)
    }
  }, [muted])

  return {
    ready: status === "ready" || status === "connected" || status === "connecting",
    status,
    isCalling,
    startCall,
    endCall,
    callDurationMs: durationMs,
    muted,
    toggleMute,
    inputLevel,
    agentSpeaking,
    assistantId,
    publicKey,
  }
}
