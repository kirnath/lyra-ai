import { type NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sortBy = searchParams.get("sort_by") || "volume24hUSD";
    const sortType = searchParams.get("sort_type") || "desc";
    const offset = searchParams.get("offset") || "0";
    const limit = searchParams.get("limit") || "20";

    const apiKey = process.env.SOLANA_TRACKER_API
    if (!apiKey) {
      return NextResponse.json({ error: "Missing SOLANA_TRACKER_API" }, { status: 500 })
    }

    const options = {
      method: "GET",
      headers: {
        accept: "application/json",
        "X-API-KEY": apiKey,
      },
    };

    const response = await fetch(
      `https://data.solanatracker.io/tokens/trending/30m`,
      options
    );

    if (!response.ok) {
      console.log(response);
      //   throw new Error(`Birdeye API error: ${response.status}`)
    }

    const data = await response.json();

    return NextResponse.json({
      data: {
        updateUnixTime: new Date(),
        updateTime: new Date(),
        tokens: data,
        total: 100,
      },
      success: true,
    });
  } catch (error) {
    console.error("Error fetching token data:", error);
    return NextResponse.json(
      { error: "Failed to fetch token data", success: false },
      { status: 500 }
    );
  }
}
