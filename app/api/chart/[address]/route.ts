import { type NextRequest, NextResponse } from "next/server"
import {  getTokenMetrics } from "@/lib/mobula"

export async function GET(request: NextRequest, { params }: { params: { address: string } }) {
  try {
    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get("timeframe") || "1D"
    const blockchain = searchParams.get("blockchain") || "Solana"

    const [ metrics] = await Promise.all([
      getTokenMetrics(params.address, blockchain),
    ])

    return NextResponse.json({
      success: true,
      data: {
        
        metrics,
        timeframe,
        address: params.address,
      },
    })
  } catch (error) {
    console.error("Error fetching chart data:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch chart data",
      },
      { status: 500 },
    )
  }
}
