'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    TrendingUp,
    TrendingDown,
    Wallet,
    ArrowUpRight,
    ArrowDownRight,
    Activity
} from 'lucide-react'
import Link from 'next/link'
import { useAuthStore } from '@/stores/auth.store'
import { pricesApi, walletApi, tradesApi } from '@/lib/api'

interface Price {
    symbol: string
    name: string
    price: number
    change_24h_percent: number
    image: string
}

interface WalletBalance {
    currency: string
    balance: number
    available_balance: number
}

// Stats Card Component
function StatCard({
    title,
    value,
    change,
    icon: Icon,
    positive = true
}: {
    title: string
    value: string
    change?: string
    icon: any
    positive?: boolean
}) {
    return (
        <div className="card">
            <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-primary-500/10 rounded-xl">
                    <Icon className="w-6 h-6 text-primary-400" />
                </div>
                {change && (
                    <span className={`flex items-center gap-1 text-sm ${positive ? 'text-success-400' : 'text-danger-400'}`}>
                        {positive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {change}
                    </span>
                )}
            </div>
            <p className="text-dark-400 text-sm mb-1">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    )
}

// Price Row Component
function PriceRow({ price, index }: { price: Price; index: number }) {
    const isPositive = price.change_24h_percent >= 0

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between py-4 border-b border-dark-700/50 last:border-0"
        >
            <div className="flex items-center gap-3">
                <img src={price.image} alt={price.name} className="w-10 h-10 rounded-full" />
                <div>
                    <p className="font-semibold">{price.name}</p>
                    <p className="text-sm text-dark-400">{price.symbol}</p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-semibold">${price.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                <p className={`text-sm ${isPositive ? 'text-success-400' : 'text-danger-400'}`}>
                    {isPositive ? '+' : ''}{price.change_24h_percent.toFixed(2)}%
                </p>
            </div>
        </motion.div>
    )
}

export default function DashboardPage() {
    const { user, accessToken } = useAuthStore()
    const [prices, setPrices] = useState<Price[]>([])
    const [wallets, setWallets] = useState<WalletBalance[]>([])
    const [openTrades, setOpenTrades] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Calculate total balance
    const totalBalance = wallets.reduce((sum, w) => sum + w.balance, 0)

    // Calculate PnL from open trades
    const totalPnL = openTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
    const isPnLPositive = totalPnL >= 0

    useEffect(() => {
        async function fetchData() {
            try {
                // Fetch prices (no auth needed)
                const priceData = await pricesApi.getAll()
                setPrices(priceData)

                // Fetch wallet balances
                if (accessToken) {
                    try {
                        const walletData = await walletApi.getBalances(accessToken)
                        setWallets(walletData || [])
                    } catch (e) {
                        console.log('Wallet fetch failed, using empty')
                        setWallets([])
                    }

                    // Fetch open trades
                    try {
                        const tradesData = await tradesApi.getMyOpen(accessToken)
                        setOpenTrades(tradesData || [])
                    } catch (e) {
                        console.log('Trades fetch failed, using empty')
                        setOpenTrades([])
                    }
                }
            } catch (error) {
                console.error('Failed to fetch data:', error)
                // Mock price data as fallback
                setPrices([
                    { symbol: 'BTC', name: 'Bitcoin', price: 43250, change_24h_percent: 2.34, image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png' },
                    { symbol: 'ETH', name: 'Ethereum', price: 2280, change_24h_percent: -1.23, image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png' },
                    { symbol: 'BNB', name: 'BNB', price: 312, change_24h_percent: 0.85, image: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png' },
                    { symbol: 'SOL', name: 'Solana', price: 98, change_24h_percent: 5.67, image: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
                ])
            } finally {
                setLoading(false)
            }
        }
        fetchData()

        // Refresh every 30 seconds
        const interval = setInterval(fetchData, 30000)
        return () => clearInterval(interval)
    }, [accessToken])

    return (
        <div className="space-y-6">
            {/* Welcome */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-1">
                        Welcome back, {user?.first_name}! 👋
                    </h1>
                    <p className="text-dark-400">Here's what's happening with your portfolio</p>
                </div>
                <Link href="/dashboard/trade" className="btn btn-primary">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Start Trading
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Balance"
                    value={`$${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={Wallet}
                />
                <StatCard
                    title="Open Trades"
                    value={openTrades.length.toString()}
                    icon={Activity}
                />
                <StatCard
                    title="Today's PnL"
                    value={`${isPnLPositive ? '+' : ''}$${totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={isPnLPositive ? TrendingUp : TrendingDown}
                    positive={isPnLPositive}
                />
                <StatCard
                    title="Total PnL"
                    value={`${isPnLPositive ? '+' : ''}$${totalPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={isPnLPositive ? TrendingUp : TrendingDown}
                    positive={isPnLPositive}
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Portfolio Chart Placeholder */}
                <div className="lg:col-span-2 card">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold">Portfolio Overview</h2>
                        <div className="flex gap-2">
                            <button className="px-3 py-1 text-sm bg-primary-500/10 text-primary-400 rounded-lg">1D</button>
                            <button className="px-3 py-1 text-sm text-dark-400 hover:bg-dark-700 rounded-lg">1W</button>
                            <button className="px-3 py-1 text-sm text-dark-400 hover:bg-dark-700 rounded-lg">1M</button>
                            <button className="px-3 py-1 text-sm text-dark-400 hover:bg-dark-700 rounded-lg">1Y</button>
                        </div>
                    </div>
                    <div className="h-64 flex items-center justify-center text-dark-400">
                        <div className="text-center">
                            <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                            <p>No trading history yet</p>
                            <p className="text-sm">Start trading to see your portfolio chart</p>
                        </div>
                    </div>
                </div>

                {/* Market Prices */}
                <div className="card">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold">Market Prices</h2>
                        <Link href="/dashboard/trade" className="text-primary-400 text-sm hover:underline">
                            View All
                        </Link>
                    </div>
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : (
                        <div className="space-y-0">
                            {prices.slice(0, 5).map((price, index) => (
                                <PriceRow key={price.symbol} price={price} index={index} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-4">
                <Link href="/dashboard/wallet" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-success-500/10 rounded-xl group-hover:bg-success-500/20 transition-colors">
                        <ArrowDownRight className="w-6 h-6 text-success-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Deposit Funds</h3>
                        <p className="text-sm text-dark-400">Add money to your account</p>
                    </div>
                </Link>

                <Link href="/dashboard/wallet" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-danger-500/10 rounded-xl group-hover:bg-danger-500/20 transition-colors">
                        <ArrowUpRight className="w-6 h-6 text-danger-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Withdraw</h3>
                        <p className="text-sm text-dark-400">Cash out your profits</p>
                    </div>
                </Link>

                <Link href="/dashboard/learn" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-primary-500/10 rounded-xl group-hover:bg-primary-500/20 transition-colors">
                        <TrendingUp className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Learn to Trade</h3>
                        <p className="text-sm text-dark-400">Start with our guides</p>
                    </div>
                </Link>
            </div>
        </div>
    )
}
