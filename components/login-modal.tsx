"use client"

import { useLogin } from "@privy-io/react-auth"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageSquare, Wallet, Shield, Zap } from "lucide-react"

export function LoginModal() {
  const { login } = useLogin()

  const features = [
    {
      icon: MessageSquare,
      title: "AI Voice Chat",
      description: "Interact with Lyra AI using voice commands",
    },
    {
      icon: Wallet,
      title: "Solana Integration",
      description: "Connect your Solana wallet for full access",
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your data is encrypted and secure",
    },
    {
      icon: Zap,
      title: "Real-time Features",
      description: "Live chat, staking, and token exploration",
    },
  ]

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary/30 glow-brand">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-primary-foreground border border-primary/50">
              <MessageSquare className="h-6 w-6" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl bg-gradient-to-r from-solana-purple to-solana-teal bg-clip-text text-transparent">
              Welcome to Lyra AI
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              Connect your Solana wallet to access the full AI-powered experience
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Features List */}
          <div className="space-y-3">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 border border-primary/30">
                  <feature.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{feature.title}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          <Button
            onClick={() =>
              login({
                loginMethods: ["wallet"],
                walletChainType: "solana-only",
                disableSignup: false,
              })
            }
            className="w-full bg-[hsl(var(--primary))] hover:opacity-90 border border-primary/50"
            size="lg"
          >
            <Wallet className="h-4 w-4 mr-2" />
            Connect Solana Wallet
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            By connecting, you agree to our Terms of Service and Privacy Policy
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
