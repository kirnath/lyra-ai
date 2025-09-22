// token-chart-modal.tsx
"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { TokenChart } from "./token-chart"
import type { PriceData } from "@/lib/mobula"

interface TokenChartModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tokenAddress: string
  tokenName: string
  tokenSymbol: string
  tokenPairAddress: string
}

export function TokenChartModal({
  open,
  onOpenChange,
  tokenAddress,
  tokenName,
  tokenSymbol,
  tokenPairAddress,
}: TokenChartModalProps) {
  const [history, setHistory] = useState<PriceData[]>([])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-full h-[600px] p-0 gap-0">
        <DialogTitle className="sr-only">
          {tokenName} ({tokenSymbol}) Chart
        </DialogTitle>
        <TokenChart
          tokenAddress={tokenAddress}
          tokenName={tokenName}
          tokenSymbol={tokenSymbol}
          className="h-full w-full"
          tokenPairAddress={tokenPairAddress}
        />
      </DialogContent>
    </Dialog>
  )
}
