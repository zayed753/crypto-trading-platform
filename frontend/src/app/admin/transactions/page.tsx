'use client'

import { useState, useEffect } from 'react'
import {
    Wallet,
    Search,
    ArrowDownLeft,
    ArrowUpRight,
    Filter
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'

interface Transaction {
    id: string
    user_id: string
    type: string
    amount: number
    currency: string
    status: string
    created_at: string
}

export default function TransactionsPage() {
    const { accessToken } = useAuthStore()
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')

    useEffect(() => {
        // For now show empty - would need a new endpoint for all transactions
        setLoading(false)
    }, [accessToken])

    const getStatusBadge = (status: string) => {
        const badges: Record<string, string> = {
            pending: 'bg-yellow-500/20 text-yellow-400',
            completed: 'bg-success-500/20 text-success-400',
            rejected: 'bg-danger-500/20 text-danger-400',
        }
        return badges[status] || 'bg-dark-700 text-dark-400'
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Transactions</h1>
                <p className="text-dark-400">View all deposit and withdrawal history</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <select
                    className="input w-auto"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="rejected">Rejected</option>
                </select>
                <select
                    className="input w-auto"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                >
                    <option value="all">All Types</option>
                    <option value="deposit">Deposits</option>
                    <option value="withdrawal">Withdrawals</option>
                </select>
            </div>

            <div className="card">
                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="text-center py-12 text-dark-400">
                        <Wallet className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No transactions found</p>
                        <p className="text-sm">Transaction history will appear here</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-dark-700 bg-dark-800/50">
                                <th className="text-left py-4 px-4 text-dark-400 font-medium">Type</th>
                                <th className="text-left py-4 px-4 text-dark-400 font-medium">User</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium">Amount</th>
                                <th className="text-center py-4 px-4 text-dark-400 font-medium">Status</th>
                                <th className="text-right py-4 px-4 text-dark-400 font-medium">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map((tx) => (
                                <tr key={tx.id} className="border-b border-dark-700/50">
                                    <td className="py-4 px-4">
                                        <div className="flex items-center gap-2">
                                            {tx.type === 'deposit'
                                                ? <ArrowDownLeft className="w-4 h-4 text-success-400" />
                                                : <ArrowUpRight className="w-4 h-4 text-danger-400" />
                                            }
                                            <span className="capitalize">{tx.type}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-4 text-dark-400">{tx.user_id.slice(0, 8)}...</td>
                                    <td className="py-4 px-4 text-right font-medium">
                                        ${tx.amount.toLocaleString()} {tx.currency}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        <span className={`px-2 py-1 rounded text-xs capitalize ${getStatusBadge(tx.status)}`}>
                                            {tx.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-4 text-right text-dark-400">
                                        {new Date(tx.created_at).toLocaleDateString()}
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
