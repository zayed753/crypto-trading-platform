'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { History, TrendingUp, TrendingDown, Filter } from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { tradesApi } from '@/lib/api'

interface Trade {
    id: string
    symbol: string
    type: 'spot' | 'futures'
    side: 'buy' | 'sell'
    entry_price: number
    exit_price?: number
    quantity: number
    pnl?: number
    status: 'open' | 'closed'
    created_at: string
}

export default function HistoryPage() {
    const { accessToken } = useAuthStore()
    const [trades, setTrades] = useState<Trade[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all')

    useEffect(() => {
        async function fetchTrades() {
            if (!accessToken) return
            try {
                const data = await tradesApi.getMyHistory(accessToken)
                setTrades(data || [])
            } catch (error) {
                console.error('Failed to fetch trades:', error)
                setTrades([])
            } finally {
                setLoading(false)
            }
        }
        fetchTrades()
    }, [accessToken])

    const filteredTrades = trades.filter(t =>
        filter === 'all' || t.status === filter
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Trade History</h1>
                <div className="flex gap-2">
                    {['all', 'open', 'closed'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as any)}
                            className={`px-4 py-2 rounded-lg text-sm capitalize ${filter === f ? 'bg-primary-500 text-white' : 'bg-dark-800 text-dark-400'
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="card">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filteredTrades.length === 0 ? (
                    <div className="text-center py-12 text-dark-400">
                        <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No trades found</p>
                        <p className="text-sm">Start trading to see your history here</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-dark-700">
                                <th className="text-left py-3 px-4 text-dark-400 font-medium">Pair</th>
                                <th className="text-left py-3 px-4 text-dark-400 font-medium">Type</th>
                                <th className="text-left py-3 px-4 text-dark-400 font-medium">Side</th>
                                <th className="text-right py-3 px-4 text-dark-400 font-medium">Entry</th>
                                <th className="text-right py-3 px-4 text-dark-400 font-medium">Exit</th>
                                <th className="text-right py-3 px-4 text-dark-400 font-medium">PnL</th>
                                <th className="text-right py-3 px-4 text-dark-400 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTrades.map((trade) => (
                                <tr key={trade.id} className="border-b border-dark-700/50">
                                    <td className="py-3 px-4 font-medium">{trade.symbol}</td>
                                    <td className="py-3 px-4 capitalize">{trade.type}</td>
                                    <td className="py-3 px-4">
                                        <span className={`flex items-center gap-1 ${trade.side === 'buy' ? 'text-success-400' : 'text-danger-400'}`}>
                                            {trade.side === 'buy' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                                            {trade.side}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right">${trade.entry_price.toLocaleString()}</td>
                                    <td className="py-3 px-4 text-right">{trade.exit_price ? `$${trade.exit_price.toLocaleString()}` : '-'}</td>
                                    <td className={`py-3 px-4 text-right ${trade.pnl && trade.pnl >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                                        {trade.pnl ? `${trade.pnl >= 0 ? '+' : ''}$${trade.pnl.toFixed(2)}` : '-'}
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <span className={`px-2 py-1 rounded text-xs ${trade.status === 'open' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-700 text-dark-400'
                                            }`}>
                                            {trade.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
