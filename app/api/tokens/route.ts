import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sortBy = searchParams.get("sort_by") || "volume24hUSD"
    const sortType = searchParams.get("sort_type") || "desc"
    const offset = searchParams.get("offset") || "0"
    const limit = searchParams.get("limit") || "20"

    const apiKey = process.env.BIRDEYE_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Missing BIRDEYE_API_KEY" }, { status: 500 })
    }

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        "X-API-KEY": apiKey,
      },
    }

    const response = await fetch(
      `https://public-api.birdeye.so/defi/token_trending?sort_by=${sortBy}&sort_type=${sortType}&offset=${offset}&limit=${limit}`,
      options,
    )

    if (!response.ok) {
        console.log(response)
    //   throw new Error(`Birdeye API error: ${response.status}`)
    }

    const data = await response.json()

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching token data:", error)
    return NextResponse.json({ error: "Failed to fetch token data", success: false }, { status: 500 })
  }
}
