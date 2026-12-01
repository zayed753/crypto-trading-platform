'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Wallet,
    ArrowDownLeft,
    ArrowUpRight,
    Copy,
    Check,
    CreditCard,
    Building2,
    Bitcoin
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { walletApi } from '@/lib/api'

type Tab = 'balance' | 'deposit' | 'withdraw'

interface WalletBalance {
    currency: string
    balance: number
    available_balance: number
}

export default function WalletPage() {
    const { user, accessToken } = useAuthStore()
    const [activeTab, setActiveTab] = useState<Tab>('balance')
    const [depositMethod, setDepositMethod] = useState<'crypto' | 'bank' | 'ewallet'>('crypto')
    const [amount, setAmount] = useState('')
    const [loading, setLoading] = useState(false)
    const [copied, setCopied] = useState(false)
    const [wallets, setWallets] = useState<WalletBalance[]>([])
    const [fetchingWallets, setFetchingWallets] = useState(true)

    useEffect(() => {
        async function fetchWallets() {
            if (!accessToken) return
            try {
                const data = await walletApi.getBalances(accessToken)
                setWallets(data || [])
            } catch (error) {
                console.error('Failed to fetch wallets:', error)
                // Default empty wallets
                setWallets([
                    { currency: 'USD', balance: 0, available_balance: 0 },
                    { currency: 'USDT', balance: 0, available_balance: 0 },
                    { currency: 'BTC', balance: 0, available_balance: 0 },
                    { currency: 'ETH', balance: 0, available_balance: 0 },
                ])
            } finally {
                setFetchingWallets(false)
            }
        }
        fetchWallets()
    }, [accessToken])

    const depositAddress = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'

    const copyAddress = () => {
        navigator.clipboard.writeText(depositAddress)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    // Calculate available USD balance
    const usdWallet = wallets.find(w => w.currency === 'USD' || w.currency === 'USDT')
    const availableBalance = usdWallet?.available_balance || 0

    const handleDeposit = async () => {
        if (!amount || !accessToken) return
        setLoading(true)

        try {
            await walletApi.deposit(accessToken, {
                amount: parseFloat(amount),
                currency: 'USD',
                method: depositMethod,
            })

            alert('Deposit request submitted! Our team will review it shortly.')
            setAmount('')
            setActiveTab('balance')
        } catch (error: any) {
            alert(error.message || 'Deposit request failed')
        } finally {
            setLoading(false)
        }
    }

    const handleWithdraw = async () => {
        if (!amount || !accessToken) return
        setLoading(true)

        try {
            await walletApi.withdraw(accessToken, {
                amount: parseFloat(amount),
                currency: 'USD',
                method: depositMethod,
                bank_details: 'Demo withdrawal request',
            })

            alert('Withdrawal request submitted! Processing within 24-48 hours.')
            setAmount('')
            setActiveTab('balance')
        } catch (error: any) {
            alert(error.message || 'Withdrawal request failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Wallet</h1>

            {/* Tabs */}
            <div className="flex bg-dark-800/50 rounded-xl p-1 w-fit">
                <button
                    onClick={() => setActiveTab('balance')}
                    className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'balance' ? 'bg-primary-500 text-white' : 'text-dark-400'
                        }`}
                >
                    <Wallet className="w-4 h-4 inline mr-2" />
                    Balance
                </button>
                <button
                    onClick={() => setActiveTab('deposit')}
                    className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'deposit' ? 'bg-success-500 text-white' : 'text-dark-400'
                        }`}
                >
                    <ArrowDownLeft className="w-4 h-4 inline mr-2" />
                    Deposit
                </button>
                <button
                    onClick={() => setActiveTab('withdraw')}
                    className={`px-6 py-2 rounded-lg font-medium transition-all ${activeTab === 'withdraw' ? 'bg-danger-500 text-white' : 'text-dark-400'
                        }`}
                >
                    <ArrowUpRight className="w-4 h-4 inline mr-2" />
                    Withdraw
                </button>
            </div>

            {/* Balance Tab */}
            {activeTab === 'balance' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid md:grid-cols-2 lg:grid-cols-4 gap-4"
                >
                    {wallets.map((wallet) => (
                        <div key={wallet.currency} className="card">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-primary-500/10 rounded-xl">
                                    <Wallet className="w-6 h-6 text-primary-400" />
                                </div>
                                <span className="font-semibold text-lg">{wallet.currency}</span>
                            </div>
                            <p className="text-2xl font-bold mb-1">
                                {wallet.balance.toFixed(wallet.currency === 'USD' || wallet.currency === 'USDT' ? 2 : 8)}
                            </p>
                            <p className="text-sm text-dark-400">
                                Available: {wallet.available_balance.toFixed(wallet.currency === 'USD' || wallet.currency === 'USDT' ? 2 : 8)}
                            </p>
                        </div>
                    ))}
                </motion.div>
            )}

            {/* Deposit Tab */}
            {activeTab === 'deposit' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-lg"
                >
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-6">Deposit Funds</h2>

                        {/* Method Selection */}
                        <div className="grid grid-cols-3 gap-3 mb-6">
                            <button
                                onClick={() => setDepositMethod('crypto')}
                                className={`p-4 rounded-xl border transition-all ${depositMethod === 'crypto'
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-dark-700 hover:border-dark-600'
                                    }`}
                            >
                                <Bitcoin className="w-6 h-6 mx-auto mb-2 text-primary-400" />
                                <p className="text-sm font-medium">Crypto</p>
                            </button>
                            <button
                                onClick={() => setDepositMethod('bank')}
                                className={`p-4 rounded-xl border transition-all ${depositMethod === 'bank'
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-dark-700 hover:border-dark-600'
                                    }`}
                            >
                                <Building2 className="w-6 h-6 mx-auto mb-2 text-primary-400" />
                                <p className="text-sm font-medium">Bank</p>
                            </button>
                            <button
                                onClick={() => setDepositMethod('ewallet')}
                                className={`p-4 rounded-xl border transition-all ${depositMethod === 'ewallet'
                                    ? 'border-primary-500 bg-primary-500/10'
                                    : 'border-dark-700 hover:border-dark-600'
                                    }`}
                            >
                                <CreditCard className="w-6 h-6 mx-auto mb-2 text-primary-400" />
                                <p className="text-sm font-medium">E-Wallet</p>
                            </button>
                        </div>

                        {/* Crypto Address */}
                        {depositMethod === 'crypto' && (
                            <div className="mb-6">
                                <label className="label">Deposit Address (BTC)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value={depositAddress}
                                        className="input font-mono text-sm"
                                    />
                                    <button
                                        onClick={copyAddress}
                                        className="btn btn-secondary px-4"
                                    >
                                        {copied ? <Check className="w-5 h-5 text-success-400" /> : <Copy className="w-5 h-5" />}
                                    </button>
                                </div>
                                <p className="text-sm text-dark-400 mt-2">
                                    Send only BTC to this address
                                </p>
                            </div>
                        )}

                        {/* Amount */}
                        <div className="mb-6">
                            <label className="label">Amount (USD)</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={handleDeposit}
                            disabled={loading || !amount}
                            className="btn btn-success w-full py-4"
                        >
                            {loading ? 'Processing...' : 'Submit Deposit Request'}
                        </button>
                    </div>
                </motion.div>
            )}

            {/* Withdraw Tab */}
            {activeTab === 'withdraw' && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-lg"
                >
                    <div className="card">
                        <h2 className="text-xl font-semibold mb-6">Withdraw Funds</h2>

                        <div className="mb-6">
                            <label className="label">Amount (USD)</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                            <p className="text-sm text-dark-400 mt-2">
                                Available: $0.00
                            </p>
                        </div>

                        <div className="mb-6">
                            <label className="label">Withdrawal Method</label>
                            <select className="input">
                                <option>Bank Transfer</option>
                                <option>Crypto (USDT)</option>
                                <option>E-Wallet</option>
                            </select>
                        </div>

                        <button
                            onClick={handleWithdraw}
                            disabled={loading || !amount}
                            className="btn btn-danger w-full py-4"
                        >
                            {loading ? 'Processing...' : 'Submit Withdrawal Request'}
                        </button>
                    </div>
                </motion.div>
            )}
        </div>
    )
}
