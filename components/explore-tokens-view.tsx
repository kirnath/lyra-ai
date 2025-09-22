"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  TrendingUp,
  TrendingDown,
  Star,
  RefreshCw,
  DollarSign,
  BarChart3,
  LineChart,
} from "lucide-react";
import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import { TokenChartModal } from "@/components/token-chart-modal";

interface Token {
  address: string;
  token: any;
  pools: any;
  events: {
    "24h": any;
  };
  name: string;
  symbol: string;
  decimals: number;
  price: number;
  price24hChangePercent: number | null;
  volume24hUSD: number;
  volume24hChangePercent: number | null;
  marketcap: number;
  fdv: number;
  liquidity: number;
  rank: number;
  logoURI: string | null;
  isFavorite?: boolean;
  pairAddress: string;
}

interface TokenResponse {
  data: {
    updateUnixTime: number;
    updateTime: string;
    tokens: Token[];
    total: number;
  };
  success: boolean;
}

export function ExploreTokensView() {
  const { toast } = useToast();
  const [tokens, setTokens] = React.useState<Token[]>([]);
  const [filteredTokens, setFilteredTokens] = React.useState<Token[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortBy, setSortBy] = React.useState("rank");
  const [sortType, setSortType] = React.useState("asc");
  const [favorites, setFavorites] = React.useState<Set<string>>(new Set());
  const [lastUpdate, setLastUpdate] = React.useState<string>("");

  // Chart modal state
  const [chartModal, setChartModal] = React.useState<{
    open: boolean;
    tokenAddress: string;
    tokenName: string;
    tokenSymbol: string;
    tokenPairAddress: string;
  }>({
    open: false,
    tokenAddress: "",
    tokenName: "",
    tokenSymbol: "",
    tokenPairAddress: "",
  });

  // Load favorites from localStorage
  React.useEffect(() => {
    const savedFavorites = localStorage.getItem("token-favorites");
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }
  }, []);

  // Fetch tokens data
  const fetchTokens = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/tokens/trending`);

      if (!response.ok) {
        throw new Error("Failed to fetch tokens");
      }

      const dataApi: TokenResponse = await response.json();

      if (dataApi.success && dataApi.data.tokens) {
        const tokensWithFavorites = await Promise.all(
          dataApi.data.tokens.map(async (token) => {
            const res = await fetch("/api/pair", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ tokenAddress: token.token.mint }),
            });

            if (!res.ok) {
              throw new Error(
                `Pair lookup failed for ${token.token.mint}: ${res.statusText}`
              );
            }

            const getPairs = await res.json();

            return {
              ...token,
              isFavorite: favorites.has(token.token.mint),
              pairAddress: getPairs.data?.pairs[0]?.pairAddress ?? null,
            };
          })
        );

        setTokens(tokensWithFavorites);
    
        setLastUpdate(dataApi.data.updateTime);
      } else {
        
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Error fetching tokens:", error);
      toast({
        title: "Error",
        description: "Failed to fetch token data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [sortBy, sortType, favorites, toast]);

  const didFetchRef = React.useRef(false);

  // Initial fetch
  React.useEffect(() => {
    if (!didFetchRef.current) {
      didFetchRef.current = true;
      fetchTokens();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter tokens based on search
  React.useEffect(() => {
    const filtered = tokens.filter(
      (token) =>
        token.token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.token.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTokens(filtered);
  }, [tokens, searchTerm]);

  const toggleFavorite = (tokenAddress: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(tokenAddress)) {
      newFavorites.delete(tokenAddress);
    } else {
      newFavorites.add(tokenAddress);
    }
    setFavorites(newFavorites);
    localStorage.setItem("token-favorites", JSON.stringify([...newFavorites]));

    // Update tokens state
    setTokens((prev) =>
      prev.map((token) =>
        token.address === tokenAddress
          ? { ...token, isFavorite: newFavorites.has(tokenAddress) }
          : token
      )
    );
  };

  const openChart = (token: Token) => {
    setChartModal({
      open: true,
      tokenAddress: token.address,
      tokenName: token.name,
      tokenSymbol: token.symbol,
      tokenPairAddress: token.pairAddress,
    });
  };

  const formatNumber = (num: number) => {
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatPrice = (price: number) => {
    if (price < 0.01) return `$${price.toFixed(6)}`;
    if (price < 1) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(2)}`;
  };

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy);
    // Set appropriate sort type for each option
    if (newSortBy === "rank") {
      setSortType("asc"); // Lower rank number = better
    } else {
      setSortType("desc"); // Higher volume/liquidity = better
    }
  };

  const totalMarketCap = tokens.reduce(
    (sum, token) => sum + token.pools[0].marketCap.usd,
    0
  );
  const totalVolume = tokens.reduce(
    (sum, token) => sum + token.pools[0].txns.volume,
    0
  );
  const favoriteCount = tokens.filter((token) => token.isFavorite).length;


  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Explore Tokens</h1>
          <p className="text-sm text-muted-foreground">
            Discover and track trending Solana tokens
            {lastUpdate && (
              <span className="ml-2">
                • Last updated: {new Date(lastUpdate).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchTokens}
            disabled={isLoading}
          >
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tokens by name or symbol..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rank">Rank</SelectItem>
            <SelectItem value="volume24hUSD">24h Volume</SelectItem>
            <SelectItem value="liquidity">Liquidity</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Market Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Market Cap
                </p>
                <p className="text-lg font-semibold">
                  {formatNumber(totalMarketCap)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">24h Volume</p>
                <p className="text-lg font-semibold">
                  {formatNumber(totalVolume)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Favorites</p>
                <p className="text-lg font-semibold">{favoriteCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Tokens Listed</p>
                <p className="text-lg font-semibold">{tokens.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tokens List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="h-4 w-4" />
            Trending Tokens
            <Badge variant="secondary">{filteredTokens.length} tokens</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[600px]">
            <div className="space-y-3">
              {isLoading ? (
                // Loading skeletons
                Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                  >
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <div className="text-right space-y-2">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </div>
                ))
              ) : filteredTokens.length === 0 ? (
                <div className="text-center py-8">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No tokens found matching your search
                  </p>
                </div>
              ) : (
                filteredTokens.map((token) => (
                  <div
                    key={token.token.mint}
                    className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          {token.token.image ? (
                            <AvatarImage
                              src={token.token.image || "/placeholder.svg"}
                              alt={token.token.symbol}
                            />
                          ) : null}
                          <AvatarFallback>
                            {token.token.symbol.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{token.token.name}</p>
                          <Badge variant="outline" className="text-xs">
                            {token.token.symbol}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>
                            Vol:{" "}
                            {formatNumber(Number(token.pools[0].txns.volume) || 0)}
                          </span>
                          <span>•</span>
                          <span>
                            Liq:{" "}
                            {formatNumber(
                              Number(token.pools[0].liquidity.usd) || 0
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">
                          {formatPrice(token.pools[0].price.usd)}
                        </p>
                        <div className="flex items-center gap-1">
                          {token.events["24h"].priceChangePercentage !==
                            null && (
                            <>
                              {token.events["24h"].priceChangePercentage > 0 ? (
                                <TrendingUp className="h-3 w-3 text-green-500" />
                              ) : (
                                <TrendingDown className="h-3 w-3 text-red-500" />
                              )}
                              <span
                                className={`text-xs ${
                                  token.events["24h"].priceChangePercentage > 0
                                    ? "text-green-500"
                                    : "text-red-500"
                                }`}
                              >
                                {token.events["24h"].priceChangePercentage > 0
                                  ? "+"
                                  : ""}
                                {token.events[
                                  "24h"
                                ].priceChangePercentage.toFixed(2)}
                                %
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleFavorite(token.address)}
                          className="h-8 w-8 p-0"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              token.isFavorite
                                ? "fill-yellow-500 text-yellow-500"
                                : "text-muted-foreground"
                            }`}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          onClick={() => openChart(token)}
                        >
                          <LineChart className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chart Modal */}
      <TokenChartModal
        open={chartModal.open}
        onOpenChange={(open) => setChartModal((prev) => ({ ...prev, open }))}
        tokenAddress={chartModal.tokenAddress}
        tokenName={chartModal.tokenName}
        tokenSymbol={chartModal.tokenSymbol}
        tokenPairAddress={chartModal.tokenPairAddress}
      />
    </div>
  );
}
