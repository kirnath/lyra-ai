"use client"

import type { LucideIcon } from "lucide-react"

interface PlaceholderViewProps {
  icon: LucideIcon
  title: string
  description: string
}

export function PlaceholderView({ icon: Icon, title, description }: PlaceholderViewProps) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <Icon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
