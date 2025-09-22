"use client"

import { ColorType, createChart, CandlestickSeries, type IChartApi, type Time } from "lightweight-charts"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"
import { getTokenMetrics, type TokenMetrics } from "@/lib/mobula"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

interface TokenChartProps {
  tokenAddress: string
  tokenName: string
  tokenSymbol: string
  className?: string
  tokenPairAddress?: string
}

export function TokenChart({ tokenAddress, tokenName, tokenSymbol, className, tokenPairAddress }: TokenChartProps) {
  const chartRef = useRef<HTMLDivElement | null>(null)
  const [metrics, setMetrics] = useState<TokenMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const getMetrics = async () => {
      const res = await getTokenMetrics(tokenAddress)
      setMetrics(res)
    }
    getMetrics()
  }, [tokenAddress])

  useEffect(() => {
    if (!chartRef.current) return
    const container = chartRef.current
    let chart: IChartApi | undefined

    const createChartLine = async () => {
      setIsLoading(true)

      chart = createChart(container, {
        layout: {
          background: { type: ColorType.Solid, color: "transparent" },
          textColor: "#fff",
        },
        grid: {
          vertLines: { color: "#383C3F" },
          horzLines: { color: "#383C3F" },
        },
        rightPriceScale: {
          borderColor: "#fff",
          textColor: "#fff",
          visible: true,
          scaleMargins: {
            top: 0.1,
            bottom: 0.1,
          },
        },
        timeScale: {
          borderColor: "hsl(var(--border))",
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 5,
          barSpacing: 15
        },
        width: container.clientWidth,
        height: container.clientHeight,
      })

      const candleSeries = chart.addSeries(CandlestickSeries, {
        lastValueVisible: true,
        priceLineVisible: true,
        priceFormat: {
          type: "price",
          precision: 6,
          minMove: 0.00000001,
        },
      })

      const toDate = new Date().toISOString().split("T")[0]
      const fromDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

      const res = await fetch("/api/ohlcv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tokenPairAddress,
          fromDate,
          toDate,
          timeframe: "1min",
        }),
      })

      const historyArray = await res.json()

      if (Array.isArray(historyArray.data.result) && historyArray.data.result.length > 0) {
        const rawTuples = [...historyArray.data.result]
        rawTuples.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        const seriesData = rawTuples.map((item: any) => ({
          time: Math.floor(new Date(item.timestamp).getTime() / 1000) as Time,
          open: item.open,
          high: item.high,
          low: item.low,
          close: item.close,
        }))
        candleSeries.setData(seriesData)
        chart.timeScale().fitContent()
        setIsLoading(false)
      }
    }

    createChartLine()

    const handleResize = () => {
      if (chart && container) {
        chart.applyOptions({
          width: container.clientWidth,
          height: container.clientHeight,
        })
      }
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      if (chart) {
        chart.remove()
      }
    }
  }, [tokenAddress, tokenPairAddress])

  return (
    <div className={cn("relative", className)}>
      {/* Compact header with token info */}
      <div className="absolute top-4 left-4 z-10 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
        <div className="flex items-center gap-3">
          <div>
            <h3 className="font-semibold text-sm">
              {tokenSymbol} / SOL
            </h3>
            {metrics && (
              <div className="flex items-center gap-3 text-xs">
                <span>${metrics.data.price.toFixed(6)}</span>
                <span
                  className={`flex items-center gap-1 ${
                    metrics.data.price_change_24h >= 0 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {metrics.data.price_change_24h >= 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {metrics.data.price_change_24h.toFixed(2)}%
                </span>
                <Badge variant="outline" className="text-xs">
                  Vol: {formatNumber(metrics.data.market_cap)}
                </Badge>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full-size chart */}
      <div ref={chartRef} className="w-full h-full" style={{ visibility: isLoading ? "hidden" : "visible" }} />

      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading chart...</p>
          </div>
        </div>
      )}
    </div>
  )
}

function formatNumber(num: number) {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`
  return num.toFixed(2)
}
