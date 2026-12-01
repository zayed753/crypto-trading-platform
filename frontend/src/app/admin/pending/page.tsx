'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Clock,
    Check,
    X,
    ArrowDownLeft,
    ArrowUpRight,
    User,
    DollarSign
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { walletApi } from '@/lib/api'

interface Transaction {
    id: string
    user_id: string
    type: 'deposit' | 'withdrawal'
    amount: number
    currency: string
    status: string
    method?: string
    created_at: string
    user?: {
        email: string
        first_name: string
        last_name: string
    }
}

export default function PendingPage() {
    const { accessToken } = useAuthStore()
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [loading, setLoading] = useState(true)
    const [processing, setProcessing] = useState<string | null>(null)

    const fetchTransactions = async () => {
        if (!accessToken) return
        try {
            const data = await walletApi.getPending(accessToken)
            setTransactions(data || [])
        } catch (error) {
            console.error('Failed to fetch transactions:', error)
            setTransactions([])
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTransactions()
    }, [accessToken])

    const processTransaction = async (id: string, action: 'approve' | 'reject') => {
        if (!accessToken) return
        setProcessing(id)

        try {
            await walletApi.process(accessToken, id, {
                status: action === 'approve' ? 'approved' : 'rejected',
            })
            // Remove from list
            setTransactions(prev => prev.filter(t => t.id !== id))
        } catch (error: any) {
            alert(error.message || 'Failed to process transaction')
        } finally {
            setProcessing(null)
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Pending Transactions</h1>
                <p className="text-dark-400">Review and approve deposit/withdrawal requests</p>
            </div>

            <div className="card">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-12 text-dark-400">
                        <Check className="w-12 h-12 mx-auto mb-3 text-success-400 opacity-50" />
                        <p className="text-lg font-medium">All caught up!</p>
                        <p className="text-sm">No pending transactions to review</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {transactions.map((tx, i) => (
                            <motion.div
                                key={tx.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-dark-800/50 rounded-xl gap-4"
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${tx.type === 'deposit'
                                        ? 'bg-success-500/10'
                                        : 'bg-danger-500/10'
                                        }`}>
                                        {tx.type === 'deposit'
                                            ? <ArrowDownLeft className="w-6 h-6 text-success-400" />
                                            : <ArrowUpRight className="w-6 h-6 text-danger-400" />
                                        }
                                    </div>
                                    <div>
                                        <p className="font-medium capitalize">{tx.type}</p>
                                        <p className="text-sm text-dark-400">
                                            User ID: {tx.user_id.slice(0, 8)}...
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <DollarSign className="w-5 h-5 text-dark-400" />
                                    <span className="text-xl font-bold">
                                        {tx.amount.toLocaleString()} {tx.currency}
                                    </span>
                                </div>

                                <div className="text-sm text-dark-400">
                                    {tx.method && <span className="capitalize">{tx.method} • </span>}
                                    {new Date(tx.created_at).toLocaleDateString()}
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => processTransaction(tx.id, 'approve')}
                                        disabled={processing === tx.id}
                                        className="btn bg-success-500/20 text-success-400 hover:bg-success-500/30 py-2 px-4"
                                    >
                                        {processing === tx.id ? '...' : <><Check className="w-4 h-4 mr-1" /> Approve</>}
                                    </button>
                                    <button
                                        onClick={() => processTransaction(tx.id, 'reject')}
                                        disabled={processing === tx.id}
                                        className="btn bg-danger-500/20 text-danger-400 hover:bg-danger-500/30 py-2 px-4"
                                    >
                                        {processing === tx.id ? '...' : <><X className="w-4 h-4 mr-1" /> Reject</>}
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
