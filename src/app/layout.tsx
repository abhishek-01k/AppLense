import { Geist, Geist_Mono } from "next/font/google"
import type { Metadata } from "next"
import type { ReactNode } from "react"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { ToastProvider } from "@/components/ui/toast"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "AppLense",
    template: "%s | AppLense",
  },
  description:
    "AI-powered App Store Optimization audits. Paste any iOS App Store URL and get a scored audit with evidence-grounded recommendations and competitor analysis.",
  keywords: [
    "ASO",
    "App Store Optimization",
    "app audit",
    "iOS",
    "Apple App Store",
    "app ranking",
  ],
  openGraph: {
    title: "AppLense",
    description:
      "AI-powered App Store Optimization audits for iOS apps. Scored across 10 ASO dimensions with actionable recommendations.",
    type: "website",
    siteName: "AppLense",
  },
  twitter: {
    card: "summary",
    title: "AppLense",
    description: "AI-powered App Store Optimization audits for iOS apps.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <body>
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
