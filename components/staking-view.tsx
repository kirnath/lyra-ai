"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Coins, TrendingUp, Clock, Zap } from "lucide-react"
import * as React from "react"
import { toast } from "sonner"

interface StakingPool {
  id: string
  name: string
  token: string
  apy: number
  totalStaked: string
  minStake: number
  lockPeriod: string
  rewards: string
}

export function StakingView() {
  const [stakingPools] = React.useState<StakingPool[]>([
    {
      id: "1",
      name: "Lyra Staking Pool",
      token: "Lyra",
      apy: 12.5,
      totalStaked: "1,234,567",
      minStake: 100,
      lockPeriod: "30 days",
      rewards: "15.2",
    },
    {
      id: "2",
      name: "AI Token Pool",
      token: "AIT",
      apy: 8.7,
      totalStaked: "987,654",
      minStake: 50,
      lockPeriod: "14 days",
      rewards: "8.9",
    },
    {
      id: "3",
      name: "Voice Rewards Pool",
      token: "VOICE",
      apy: 15.3,
      totalStaked: "456,789",
      minStake: 25,
      lockPeriod: "60 days",
      rewards: "22.1",
    },
  ])

  const [stakeAmounts, setStakeAmounts] = React.useState<Record<string, string>>({})
  const [selectedPool, setSelectedPool] = React.useState<string | null>(null)

  const handleStakeAmountChange = (poolId: string, value: string) => {
    setStakeAmounts((prev) => ({
      ...prev,
      [poolId]: value,
    }))
  }

  const handleStake = (poolId: string) => {
    toast("Staking is not available yet.", {
        closeButton: false,
        position: "bottom-center",
        className: "bg-black text-white border-0"
    })
    setSelectedPool(poolId)
    const amount = stakeAmounts[poolId] || ""
    // Implement staking logic here
    console.log(`Staking ${amount} in pool ${poolId}`)
  }

  return (
    <div className="p-4 space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Staked</p>
                <p className="text-lg font-semibold">$45,678</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Total Rewards</p>
                <p className="text-lg font-semibold">$1,234</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              <div>
                <p className="text-sm text-muted-foreground">Active Stakes</p>
                <p className="text-lg font-semibold">3</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-500" />
              <div>
                <p className="text-sm text-muted-foreground">Avg APY</p>
                <p className="text-lg font-semibold">12.2%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staking Pools */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Available Staking Pools</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {stakingPools.map((pool) => (
            <Card key={pool.id} className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{pool.name}</CardTitle>
                  <Badge variant="secondary">{pool.token}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">APY</p>
                    <p className="font-semibold text-green-500">{pool.apy}%</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Lock Period</p>
                    <p className="font-semibold">{pool.lockPeriod}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Min Stake</p>
                    <p className="font-semibold">
                      {pool.minStake} {pool.token}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Your Rewards</p>
                    <p className="font-semibold text-blue-500">
                      {pool.rewards} {pool.token}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Total Staked</span>
                    <span>
                      {pool.totalStaked} {pool.token}
                    </span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>

                <div className="flex gap-2">
                  <Input
                    placeholder={`Min ${pool.minStake} ${pool.token}`}
                    value={stakeAmounts[pool.id] || ""}
                    onChange={(e) => handleStakeAmountChange(pool.id, e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={() => handleStake(pool.id)} size="sm">
                    Stake
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
