"use client"

import type React from "react"

import { PrivyProvider as BasePrivyProvider } from "@privy-io/react-auth"
import { toSolanaWalletConnectors } from '@privy-io/react-auth/solana';

interface PrivyProviderProps {
  children: React.ReactNode
}

export function PrivyProvider({ children }: PrivyProviderProps) {
  return (
    <BasePrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID || "cmcbnp69101knl80mgcsq875n"}
      config={{
        loginMethods: ["wallet"],
        appearance: {
          theme: "dark",
          accentColor: "#676FFF",
          logo: "/logo_h.png",
          showWalletLoginFirst: true,
          walletList: ['detected_wallets', 'metamask', 'coinbase_wallet', 'rainbow', 'wallet_connect'],
          walletChainType: "solana-only"
        },
        externalWallets: { solana: { connectors: toSolanaWalletConnectors()  } },
        embeddedWallets: {
          createOnLogin: "users-without-wallets",
        },
        supportedChains: [
          {
            id: 101, // Solana Mainnet
            name: "Solana",
            network: "solana-mainnet",
            nativeCurrency: {
              name: "SOL",
              symbol: "SOL",
              decimals: 9,
            },
            rpcUrls: {
              default: {
                http: ["https://api.mainnet-beta.solana.com"],
              },
            },
          },
        ],
      }}
    >
      {children}
    </BasePrivyProvider>
  )
}
