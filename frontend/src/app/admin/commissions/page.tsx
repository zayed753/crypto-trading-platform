'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    DollarSign,
    Clock,
    CheckCircle,
    XCircle,
    Loader2,
    Search,
    Filter,
    TrendingUp,
    Wallet
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'

interface Commission {
    id: string
    agent_id: string
    source_type: 'signup' | 'deposit' | 'trade' | 'investment'
    amount: number
    currency: string
    status: 'pending' | 'approved' | 'paid' | 'rejected'
    paid_at?: string
    created_at: string
    agent?: {
        first_name: string
        last_name: string
        email: string
    }
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

export default function AdminCommissionsPage() {
    const { accessToken } = useAuthStore()
    const [commissions, setCommissions] = useState<Commission[]>([])
    const [loading, setLoading] = useState(true)
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [typeFilter, setTypeFilter] = useState<string>('all')
    const [processing, setProcessing] = useState<string | null>(null)
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        paid: 0,
        totalPending: 0,
    })

    useEffect(() => {
        loadCommissions()
    }, [accessToken, statusFilter, typeFilter])

    const loadCommissions = async () => {
        if (!accessToken) return
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (statusFilter !== 'all') params.set('status', statusFilter)
            if (typeFilter !== 'all') params.set('source_type', typeFilter)

            const res = await fetch(`${API_URL}/affiliates/commissions?${params}`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            })
            if (res.ok) {
                const data = await res.json()
                setCommissions(data)

                // Calculate stats
                const pending = data.filter((c: Commission) => c.status === 'pending')
                const approved = data.filter((c: Commission) => c.status === 'approved')
                const paid = data.filter((c: Commission) => c.status === 'paid')
                setStats({
                    pending: pending.length,
                    approved: approved.length,
                    paid: paid.length,
                    totalPending: [...pending, ...approved].reduce((sum: number, c: Commission) => sum + c.amount, 0),
                })
            }
        } catch (e) {
            console.error('Failed to load commissions:', e)
        } finally {
            setLoading(false)
        }
    }

    const processCommission = async (id: string, action: 'approve' | 'reject' | 'pay') => {
        if (!accessToken) return
        setProcessing(id)
        try {
            const res = await fetch(`${API_URL}/affiliates/commissions/${id}/process`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ action }),
            })
            if (res.ok) {
                loadCommissions()
            }
        } catch (e) {
            console.error('Failed to process commission:', e)
        } finally {
            setProcessing(null)
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    const getSourceIcon = (type: string) => {
        switch (type) {
            case 'signup': return <Users className="w-4 h-4" />
            case 'deposit': return <Wallet className="w-4 h-4" />
            case 'trade': return <TrendingUp className="w-4 h-4" />
            case 'investment': return <DollarSign className="w-4 h-4" />
            default: return <DollarSign className="w-4 h-4" />
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-warning-500/20 text-warning-400'
            case 'approved': return 'bg-primary-500/20 text-primary-400'
            case 'paid': return 'bg-success-500/20 text-success-400'
            case 'rejected': return 'bg-danger-500/20 text-danger-400'
            default: return 'bg-dark-600 text-dark-400'
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Commissions</h1>
                <p className="text-dark-400">Manage agent commissions and payouts</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-warning-500/10 rounded-xl">
                            <Clock className="w-6 h-6 text-warning-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Pending</p>
                            <p className="text-2xl font-bold">{stats.pending}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary-500/10 rounded-xl">
                            <CheckCircle className="w-6 h-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Approved</p>
                            <p className="text-2xl font-bold">{stats.approved}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-success-500/10 rounded-xl">
                            <DollarSign className="w-6 h-6 text-success-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Paid</p>
                            <p className="text-2xl font-bold">{stats.paid}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-accent-500/10 rounded-xl">
                            <Wallet className="w-6 h-6 text-accent-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Pending</p>
                            <p className="text-2xl font-bold">${stats.totalPending.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                <div>
                    <label className="text-sm text-dark-400 mb-1 block">Status</label>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="paid">Paid</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>
                <div>
                    <label className="text-sm text-dark-400 mb-1 block">Source Type</label>
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 focus:outline-none focus:border-primary-500"
                    >
                        <option value="all">All Types</option>
                        <option value="signup">Signup</option>
                        <option value="deposit">Deposit</option>
                        <option value="trade">Trade</option>
                        <option value="investment">Investment</option>
                    </select>
                </div>
            </div>

            {/* Commissions Table */}
            <div className="card overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                    </div>
                ) : commissions.length === 0 ? (
                    <div className="text-center py-12 text-dark-400">
                        <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No commissions found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-dark-800">
                                <tr>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-dark-400">Agent</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-dark-400">Source</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-dark-400">Amount</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-dark-400">Status</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-dark-400">Date</th>
                                    <th className="text-right px-4 py-3 text-sm font-medium text-dark-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-700/50">
                                {commissions.map((commission) => (
                                    <tr key={commission.id} className="hover:bg-dark-800/50">
                                        <td className="px-4 py-4">
                                            <div>
                                                <p className="font-medium">
                                                    {commission.agent?.first_name} {commission.agent?.last_name}
                                                </p>
                                                <p className="text-sm text-dark-400">{commission.agent?.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-dark-700 rounded-lg text-sm">
                                                {getSourceIcon(commission.source_type)}
                                                {commission.source_type.charAt(0).toUpperCase() + commission.source_type.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <p className="font-semibold">${commission.amount.toFixed(2)}</p>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(commission.status)}`}>
                                                {commission.status.charAt(0).toUpperCase() + commission.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-dark-400">
                                            {formatDate(commission.created_at)}
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            {processing === commission.id ? (
                                                <Loader2 className="w-5 h-5 animate-spin ml-auto" />
                                            ) : (
                                                <div className="flex items-center justify-end gap-2">
                                                    {commission.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => processCommission(commission.id, 'approve')}
                                                                className="p-2 hover:bg-success-500/20 rounded-lg text-success-400 transition-colors"
                                                                title="Approve"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => processCommission(commission.id, 'reject')}
                                                                className="p-2 hover:bg-danger-500/20 rounded-lg text-danger-400 transition-colors"
                                                                title="Reject"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                    {commission.status === 'approved' && (
                                                        <button
                                                            onClick={() => processCommission(commission.id, 'pay')}
                                                            className="px-3 py-1.5 bg-success-500 hover:bg-success-600 rounded-lg text-sm font-medium transition-colors"
                                                        >
                                                            Pay Out
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
