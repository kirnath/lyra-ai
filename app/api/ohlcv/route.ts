import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { tokenPairAddress, fromDate, toDate, timeframe } = await request.json();

  if (!tokenPairAddress || !fromDate || !toDate) {
    return NextResponse.json(
      { error: "Missing tokenPairAddress, fromDate or toDate" },
      { status: 400 }
    );
  }

  const apiKey = process.env.MORALIS_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing MORALIS_API_KEY" }, { status: 500 })
  }

  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      "X-API-Key": apiKey,
    },
  };

  const url = new URL(
    `https://solana-gateway.moralis.io/token/mainnet/pairs/${tokenPairAddress}/ohlcv`
  );
  url.searchParams.set("timeframe", timeframe);
  url.searchParams.set("currency", "usd");
  url.searchParams.set("fromDate", fromDate);
  url.searchParams.set("toDate", toDate);
  url.searchParams.set("limit", "500");

  const res = await fetch(url.toString(), options);
  if (!res.ok) {
    const err = await res.text();
    return NextResponse.json({ error: err }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json({ data });
}
