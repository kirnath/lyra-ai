"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"

export function EnvSetup() {
  return (
    <Alert className="mb-4">
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription>
        <strong>Setup Required:</strong> Add <code>NEXT_PUBLIC_VAPI_PUBLIC_KEY</code> and
        <code> NEXT_PUBLIC_VAPI_ASSISTANT_ID</code> to enable realtime voice calls.
      </AlertDescription>
    </Alert>
  )
}
