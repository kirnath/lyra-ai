"use client"

import * as React from "react"
import { Mic, MicOff, Play, Pause, Trash2, Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface VoiceRecorderProps {
  onSendMessage: (audioBlob: Blob, duration: number) => Promise<void>
  isProcessing: boolean
}

export function VoiceRecorder({ onSendMessage, isProcessing }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = React.useState(false)
  const [mediaRecorder, setMediaRecorder] = React.useState<MediaRecorder | null>(null)
  const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [recordingTime, setRecordingTime] = React.useState(0)

  const audioRef = React.useRef<HTMLAudioElement>(null)
  const recordingIntervalRef = React.useRef<NodeJS.Timeout>()

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      const chunks: BlobPart[] = []

      recorder.ondataavailable = (event) => {
        chunks.push(event.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/wav" })
        setAudioBlob(blob)
        stream.getTracks().forEach((track) => track.stop())
      }

      recorder.start()
      setMediaRecorder(recorder)
      setIsRecording(true)
      setRecordingTime(0)

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1)
      }, 1000)
    } catch (error) {
      console.error("Error accessing microphone:", error)
    }
  }

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop()
      setIsRecording(false)
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current)
      }
    }
  }

  const playAudio = () => {
    if (audioBlob && audioRef.current) {
      const audioUrl = URL.createObjectURL(audioBlob)
      audioRef.current.src = audioUrl
      audioRef.current.play()
      setIsPlaying(true)

      audioRef.current.onended = () => {
        setIsPlaying(false)
        URL.revokeObjectURL(audioUrl)
      }
    }
  }

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const clearRecording = () => {
    setAudioBlob(null)
    setIsPlaying(false)
    setRecordingTime(0)
    if (audioRef.current) {
      audioRef.current.src = ""
    }
  }

  const handleSend = async () => {
    if (audioBlob) {
      await onSendMessage(audioBlob, recordingTime)
      clearRecording()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <Card className="border-red-500/30 border-dashed hover:border-red-500/50 transition-colors">
      <CardContent className="p-4">
        <div className="flex flex-col items-center gap-3">
          {isRecording && (
            <div className="text-lg font-mono text-red-400 animate-pulse">{formatTime(recordingTime)}</div>
          )}

          <div className="flex items-center gap-2">
            {!isRecording ? (
              <Button
                onClick={startRecording}
                size="sm"
                className="h-10 w-10 rounded-full bg-red-500 hover:bg-red-600 border border-red-500/50"
              >
                <Mic className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={stopRecording}
                size="sm"
                variant="destructive"
                className="h-10 w-10 rounded-full animate-pulse bg-red-600 hover:bg-red-700 glow-red"
              >
                <MicOff className="h-4 w-4" />
              </Button>
            )}
          </div>

          {isRecording && <p className="text-xs text-muted-foreground">Recording... Click to stop</p>}

          {audioBlob && !isRecording && (
            <div className="flex items-center gap-2">
              <Button
                onClick={isPlaying ? pauseAudio : playAudio}
                variant="outline"
                size="sm"
                className="border-red-500/30 hover:bg-red-500/10 bg-transparent"
              >
                {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </Button>

              <Button onClick={handleSend} disabled={isProcessing} size="sm" className="bg-red-500 hover:bg-red-600">
                <Send className="h-3 w-3 mr-1" />
                {isProcessing ? "Processing..." : "Send"}
              </Button>

              <Button
                onClick={clearRecording}
                variant="outline"
                size="sm"
                className="border-red-500/30 hover:bg-red-500/10 bg-transparent"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}

          <audio ref={audioRef} className="hidden" />
        </div>
      </CardContent>
    </Card>
  )
}
