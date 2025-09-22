import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import localFont from "next/font/local"
import "./globals.css"
import { PrivyProvider } from "@/components/privy-provider"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"] })
const cabin = localFont({
    src:"../public/fonts/Cabin/KantumruyPro-VariableFont_wght.ttf",
    variable: "--font-cabin"
})
export const metadata: Metadata = {
  title: "Lyra AI Dashboard",
  description: "AI-powered voice chat application",
    generator: 'Lyralabs.cloud'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} ${cabin.variable}`}>
        <PrivyProvider>{children}</PrivyProvider>
        <Toaster />
      </body>
    </html>
  )
}
