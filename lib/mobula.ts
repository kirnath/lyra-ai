import { Mobula } from "mobula-sdk"

// Initialize Mobula client with API key (public for browser usage)
const mobulaKey = process.env.NEXT_PUBLIC_MOBULA_API_KEY || ""
if (!mobulaKey) {
  // eslint-disable-next-line no-console
  console.warn("NEXT_PUBLIC_MOBULA_API_KEY is not set; token metrics may fail")
}
const mobula = new Mobula({ apiKeyAuth: mobulaKey })

export interface PriceData {
    data: any
}

export interface TokenMetrics {
  data: {
    ath: number,
    circulating_supply: number,
    contracts: {
        address: string,
        blockchainId: string
    },
    decimals: number,
    liquidity: number,
    logo: string,
    market_cap: number,
    market_cap_diluted: number,
    name: string,
    native: {
        name: string,
        symbol: string,
        address: string
    }
    price: number,
    priceNative: number,
    price_change_1h: number,
    price_change_1m: number,
    price_change_1y: number,
    price_change_7d: number,
    price_change_24h: number,
    symbol: string,
    total_supply: number,
    volume: number,
    volume_7d: number,
    volume_change_24h: number
  }
}

/**
 * Fetch historical price data for a token using Mobula SDK.
 * The latest SDK returns the raw JSON body, which includes price_history at the top level.
 */
export async function getTokenPriceHistory(
  tokenAddress: string,
  timeframe = "1m",
  blockchain = "Solana",
): Promise<PriceData[]> {
  try {
    // Mobula SDK returns the JSON body as the response object
    const response = await mobula.fetchPairMarketData({
      address: tokenAddress,
      blockchain: blockchain,
      
    })

    // Extract price_history directly from the response
    const rawHistory = (response as any)
    if (!rawHistory) return []

    return [{
        data: rawHistory
    }
    ]
  } catch (error) {
    console.error("Error fetching price history:", error)
    return []
  }
}

/**
 * Fetch current token metrics using Mobula SDK.
 */
export async function getTokenMetrics(
  tokenAddress: string,
  blockchain = "Solana",
): Promise<TokenMetrics | null> {
  try {
    const response = await mobula.fetchAssetMarketData({
      asset: tokenAddress,
      blockchain,
    })

    // The SDK returns metrics directly on the response object
    const data: any = response as any
    if (!data) return null

    return {
      data: data.object.data
    }
  } catch (error) {
    console.error("Error fetching token metrics:", error)
    return null
  }
}

/**
 * Compute timestamp offset for a given timeframe.
 */
function getFromTimestamp(timeframe: string): number {
  const now = Date.now()
  const durations: Record<string, number> = {
    "1H": 60 * 60 * 1000,
    "4H": 4 * 60 * 60 * 1000,
    "1D": 24 * 60 * 60 * 1000,
    "7D": 7 * 24 * 60 * 60 * 1000,
    "30D": 30 * 24 * 60 * 60 * 1000,
    "90D": 90 * 24 * 60 * 60 * 1000,
  }
  return now - (durations[timeframe] || durations["1D"])
}

export { mobula }
