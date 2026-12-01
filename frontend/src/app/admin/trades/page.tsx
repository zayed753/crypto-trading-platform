'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    TrendingUp,
    TrendingDown,
    X as CloseIcon,
    Eye,
    Search
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { tradesApi } from '@/lib/api'

interface Trade {
    id: string
    user_id: string
    symbol: string
    type: 'spot' | 'futures'
    side: 'buy' | 'sell'
    entry_price: number
    quantity: number
    leverage: number
    status: string
    margin_used: number
    created_at: string
}

export default function TradesPage() {
    const { accessToken } = useAuthStore()
    const [trades, setTrades] = useState<Trade[]>([])
    const [loading, setLoading] = useState(true)
    const [closing, setClosing] = useState<string | null>(null)
    const [search, setSearch] = useState('')

    const fetchTrades = async () => {
        if (!accessToken) return
        try {
            const data = await tradesApi.getAllOpen(accessToken)
            setTrades(data || [])
        } catch (error) {
            console.error('Failed to fetch trades:', error)
            setTrades([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTrades()
    }, [accessToken])

    const closeTrade = async (tradeId: string) => {
        if (!accessToken) return
        setClosing(tradeId)

        try {
            await tradesApi.closeForClient(accessToken, tradeId)
            setTrades(prev => prev.filter(t => t.id !== tradeId))
        } catch (error: any) {
            alert(error.message || 'Failed to close trade')
        } finally {
            setClosing(null)
        }
    }

    const filteredTrades = trades.filter(t =>
        t.symbol.toLowerCase().includes(search.toLowerCase()) ||
        t.user_id.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-1">Open Trades</h1>
                    <p className="text-dark-400">Monitor and manage all active positions</p>
                </div>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input
                    type="text"
                    className="input pl-12"
                    placeholder="Search by symbol or user..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="card overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filteredTrades.length === 0 ? (
                    <div className="text-center py-12 text-dark-400">
                        <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No open trades</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-dark-700 bg-dark-800/50">
                                <th className="text-left py-4 px-4 text-dark-400 font-medium">Pair</th>
                                <th className="text-left py-4 px-4 text-dark-400 font-medium">Type</th>
                                <th className="text-left py-4 px-4 text-dark-400 font-medium">Side</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium">Entry</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium">Size</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium hidden md:table-cell">Margin</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTrades.map((trade, i) => (
                                <motion.tr
                                    key={trade.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.02 }}
                                    className="border-b border-dark-700/50"
                                >
                                    <td className="py-4 px-4 font-medium">{trade.symbol}</td>
                                    <td className="py-4 px-4 capitalize">
                                        {trade.type}
                                        {trade.leverage > 1 && <span className="text-xs text-dark-400 ml-1">{trade.leverage}x</span>}
                                    </td>
                                    <td className="py-4 px-4">
                                        <span className={`flex items-center gap-1 ${trade.side === 'buy' ? 'text-success-400' : 'text-danger-400'}`}>
                                            {trade.side === 'buy' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                            {trade.side}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right">${trade.entry_price.toLocaleString()}</td>
                                    <td className="py-4 px-4 text-right">{trade.quantity}</td>
                                    <td className="py-4 px-4 text-right hidden md:table-cell">${trade.margin_used.toFixed(2)}</td>
                                    <td className="py-4 px-4 text-right">
                                        <button
                                            onClick={() => closeTrade(trade.id)}
                                            disabled={closing === trade.id}
                                            className="btn bg-danger-500/20 text-danger-400 hover:bg-danger-500/30 py-1 px-3 text-sm"
                                        >
                                            {closing === trade.id ? '...' : 'Close'}
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
