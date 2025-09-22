import { type NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const { tokenAddress } = await request.json();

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

  const res = await fetch(
    `https://solana-gateway.moralis.io/token/mainnet/${tokenAddress}/pairs`,
    options
  );
  const data = await res.json()
  return NextResponse.json({
    data,
  });
}
