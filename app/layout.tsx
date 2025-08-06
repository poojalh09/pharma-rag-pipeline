import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PharmaRAG - AI-Powered Pharmaceutical Research Assistant",
  description:
    "Advanced multi-agent RAG system for pharmaceutical research and drug discovery with human-in-the-loop validation.",
  keywords: "pharmaceutical, AI, drug discovery, research, RAG, multi-agent",
  authors: [{ name: "PharmaRAG Team" }],
  openGraph: {
    title: "PharmaRAG - AI-Powered Pharmaceutical Research",
    description: "Accelerate drug discovery with advanced AI-powered research tools",
    type: "website",
    images: ["/og-image.png"],
  },
    generator: 'v0.dev'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
