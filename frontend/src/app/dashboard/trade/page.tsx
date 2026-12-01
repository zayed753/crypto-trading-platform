'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    TrendingUp,
    TrendingDown,
    ArrowUpDown,
    Info
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { pricesApi, tradesApi } from '@/lib/api'

interface Price {
    symbol: string
    name: string
    price: number
    change_24h_percent: number
    image: string
}

export default function TradePage() {
    const { user, accessToken } = useAuthStore()
    const [prices, setPrices] = useState<Price[]>([])
    const [selectedPair, setSelectedPair] = useState('BTC/USDT')
    const [tradeType, setTradeType] = useState<'spot' | 'futures'>('spot')
    const [side, setSide] = useState<'buy' | 'sell'>('buy')
    const [amount, setAmount] = useState('')
    const [leverage, setLeverage] = useState(1)
    const [loading, setLoading] = useState(false)

    const selectedPrice = prices.find(p => `${p.symbol}/USDT` === selectedPair)

    useEffect(() => {
        async function fetchPrices() {
            try {
                const data = await pricesApi.getAll()
                setPrices(data)
            } catch (error) {
                console.error('Failed to fetch prices')
            }
        }
        fetchPrices()
        const interval = setInterval(fetchPrices, 10000)
        return () => clearInterval(interval)
    }, [])

    const handleTrade = async () => {
        if (!amount || !accessToken) return
        setLoading(true)

        try {
            await tradesApi.open(accessToken, {
                symbol: selectedPair,
                type: tradeType,
                side,
                quantity: parseFloat(amount),
                leverage: tradeType === 'futures' ? leverage : undefined,
            })

            alert(`${side.toUpperCase()} order placed successfully!`)
            setAmount('')
        } catch (error: any) {
            alert(error.message || 'Trade failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Trade</h1>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Trading Pairs */}
                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Markets</h2>
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                        {prices.map((price) => {
                            const pair = `${price.symbol}/USDT`
                            const isSelected = pair === selectedPair
                            const isPositive = price.change_24h_percent >= 0

                            return (
                                <button
                                    key={price.symbol}
                                    onClick={() => setSelectedPair(pair)}
                                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${isSelected
                                        ? 'bg-primary-500/10 border border-primary-500/30'
                                        : 'hover:bg-dark-700/50'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <img src={price.image} alt={price.name} className="w-8 h-8 rounded-full" />
                                        <div className="text-left">
                                            <p className="font-medium">{pair}</p>
                                            <p className="text-sm text-dark-400">{price.name}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-medium">${price.price.toLocaleString()}</p>
                                        <p className={`text-sm ${isPositive ? 'text-success-400' : 'text-danger-400'}`}>
                                            {isPositive ? '+' : ''}{price.change_24h_percent.toFixed(2)}%
                                        </p>
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Chart Placeholder */}
                <div className="card lg:col-span-1">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            {selectedPrice && (
                                <img src={selectedPrice.image} alt="" className="w-8 h-8 rounded-full" />
                            )}
                            <div>
                                <h2 className="text-lg font-semibold">{selectedPair}</h2>
                                <p className={`text-lg ${selectedPrice && selectedPrice.change_24h_percent >= 0 ? 'text-success-400' : 'text-danger-400'}`}>
                                    ${selectedPrice?.price.toLocaleString() || '--'}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="h-64 flex items-center justify-center text-dark-400 border border-dark-700/50 rounded-xl">
                        <div className="text-center">
                            <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p className="text-sm">Chart coming soon</p>
                        </div>
                    </div>
                </div>

                {/* Order Form */}
                <div className="card">
                    <h2 className="text-lg font-semibold mb-4">Place Order</h2>

                    {/* Type Toggle */}
                    <div className="flex bg-dark-800 rounded-xl p-1 mb-4">
                        <button
                            onClick={() => setTradeType('spot')}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tradeType === 'spot' ? 'bg-primary-500 text-white' : 'text-dark-400'
                                }`}
                        >
                            Spot
                        </button>
                        <button
                            onClick={() => setTradeType('futures')}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${tradeType === 'futures' ? 'bg-primary-500 text-white' : 'text-dark-400'
                                }`}
                        >
                            Futures
                        </button>
                    </div>

                    {/* Side Toggle */}
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setSide('buy')}
                            className={`flex-1 py-3 rounded-xl font-medium transition-all ${side === 'buy'
                                ? 'bg-success-500 text-white'
                                : 'bg-dark-700 text-dark-400'
                                }`}
                        >
                            <TrendingUp className="w-4 h-4 inline mr-2" />
                            Buy / Long
                        </button>
                        <button
                            onClick={() => setSide('sell')}
                            className={`flex-1 py-3 rounded-xl font-medium transition-all ${side === 'sell'
                                ? 'bg-danger-500 text-white'
                                : 'bg-dark-700 text-dark-400'
                                }`}
                        >
                            <TrendingDown className="w-4 h-4 inline mr-2" />
                            Sell / Short
                        </button>
                    </div>

                    {/* Leverage (futures only) */}
                    {tradeType === 'futures' && (
                        <div className="mb-4">
                            <label className="label flex items-center gap-1">
                                Leverage
                                <Info className="w-4 h-4 text-dark-400" />
                            </label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="range"
                                    min="1"
                                    max="100"
                                    value={leverage}
                                    onChange={(e) => setLeverage(parseInt(e.target.value))}
                                    className="flex-1"
                                />
                                <span className="w-16 text-center font-mono bg-dark-800 px-2 py-1 rounded">
                                    {leverage}x
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Amount */}
                    <div className="mb-4">
                        <label className="label">Amount</label>
                        <div className="relative">
                            <input
                                type="number"
                                className="input pr-20"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400">
                                {selectedPair.split('/')[0]}
                            </span>
                        </div>
                    </div>

                    {/* Estimated */}
                    <div className="bg-dark-800/50 rounded-xl p-4 mb-4">
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-dark-400">Entry Price</span>
                            <span>${selectedPrice?.price.toLocaleString() || '--'}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                            <span className="text-dark-400">Order Value</span>
                            <span>${((parseFloat(amount) || 0) * (selectedPrice?.price || 0)).toLocaleString()}</span>
                        </div>
                        {tradeType === 'futures' && (
                            <div className="flex justify-between text-sm">
                                <span className="text-dark-400">Margin Required</span>
                                <span>${(((parseFloat(amount) || 0) * (selectedPrice?.price || 0)) / leverage).toFixed(2)}</span>
                            </div>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        onClick={handleTrade}
                        disabled={loading || !amount}
                        className={`w-full py-4 rounded-xl font-semibold transition-all ${side === 'buy'
                            ? 'bg-success-500 hover:bg-success-600 text-white'
                            : 'bg-danger-500 hover:bg-danger-600 text-white'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {loading ? 'Processing...' : `${side === 'buy' ? 'Buy' : 'Sell'} ${selectedPair.split('/')[0]}`}
                    </button>
                </div>
            </div>
        </div>
    )
}
