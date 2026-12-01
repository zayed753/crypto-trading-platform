import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
    title: 'CryptoTrade — The Exchange That Moves With You',
    description: 'Next-generation crypto trading with real-time data, zero-fee spot trading, 285ms execution and institutional-grade security. Trade smarter.',
    keywords: 'crypto, cryptocurrency, bitcoin, ethereum, trading, exchange, DeFi, Web3',
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
                <link rel="preconnect" href="https://api.fontshare.com" />
                <link href="https://api.fontshare.com/v2/css?f[]=clash-display@700,600,500,400&display=swap" rel="stylesheet" />
            </head>
            <body className="font-sans bg-cream">
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}
