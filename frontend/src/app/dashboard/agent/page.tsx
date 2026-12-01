'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    Copy,
    DollarSign,
    TrendingUp,
    Link as LinkIcon,
    CheckCircle,
    Clock,
    Gift,
    Share2
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { affiliatesApi } from '@/lib/api'

interface Referral {
    id: string
    email: string
    first_name: string
    last_name: string
    status: string
    created_at: string
    total_trades: number
    commission_earned: number
}

interface Commission {
    id: string
    referral_id: string
    amount: number
    status: 'pending' | 'paid'
    type: string
    created_at: string
}

export default function AgentDashboardPage() {
    const { user, accessToken } = useAuthStore()
    const [referrals, setReferrals] = useState<Referral[]>([])
    const [commissions, setCommissions] = useState<Commission[]>([])
    const [stats, setStats] = useState({
        total_referrals: 0,
        active_referrals: 0,
        total_commissions: 0,
        pending_commissions: 0,
        paid_commissions: 0
    })
    const [loading, setLoading] = useState(true)
    const [copied, setCopied] = useState(false)

    const referralLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${user?.referral_code || ''}`

    useEffect(() => {
        fetchAgentData()
    }, [accessToken])

    const fetchAgentData = async () => {
        if (!accessToken) return
        try {
            const [referralsData, commissionsData, statsData] = await Promise.all([
                affiliatesApi.getMyReferrals(accessToken),
                affiliatesApi.getMyCommissions(accessToken),
                affiliatesApi.getMyStats(accessToken),
            ])
            setReferrals(referralsData)
            setCommissions(commissionsData)
            setStats(statsData)
        } catch (error) {
            console.error('Failed to fetch agent data:', error)
        } finally {
            setLoading(false)
        }
    }

    const copyReferralLink = () => {
        navigator.clipboard.writeText(referralLink)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Agent Dashboard</h1>
                <p className="text-dark-400">Track your referrals and commissions</p>
            </div>

            {/* Referral Link Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card bg-gradient-to-r from-primary-600/20 to-blue-600/20 border-primary-500/30"
            >
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                        <Share2 className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Your Referral Link</h2>
                        <p className="text-dark-400 text-sm">Share this link to earn commissions</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <input
                        type="text"
                        value={referralLink}
                        readOnly
                        className="input flex-1 bg-dark-800/50"
                    />
                    <button
                        onClick={copyReferralLink}
                        className={`btn ${copied ? 'btn-success' : 'btn-primary'} flex items-center gap-2`}
                    >
                        {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copied!' : 'Copy'}
                    </button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Referrals</p>
                            <p className="text-2xl font-bold text-white">{stats.total_referrals}</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Active Referrals</p>
                            <p className="text-2xl font-bold text-white">{stats.active_referrals}</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-yellow-500/10 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Earned</p>
                            <p className="text-2xl font-bold text-white">${stats.total_commissions.toLocaleString()}</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                            <Clock className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Pending Payout</p>
                            <p className="text-2xl font-bold text-white">${stats.pending_commissions.toLocaleString()}</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Referrals Table */}
            <div className="card">
                <h3 className="text-lg font-bold text-white mb-4">Your Referrals</h3>
                {loading ? (
                    <div className="flex justify-center py-8">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : referrals.length === 0 ? (
                    <div className="text-center py-12">
                        <Gift className="w-12 h-12 text-dark-500 mx-auto mb-4" />
                        <p className="text-dark-400">No referrals yet</p>
                        <p className="text-dark-500 text-sm mt-1">Share your link to start earning!</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700">
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">User</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Status</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Trades</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Commission</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {referrals.map((referral, index) => (
                                    <motion.tr
                                        key={referral.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="border-b border-dark-700/50 hover:bg-dark-700/30"
                                    >
                                        <td className="py-4 px-4">
                                            <div>
                                                <p className="font-medium text-white">{referral.first_name} {referral.last_name}</p>
                                                <p className="text-sm text-dark-400">{referral.email}</p>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${referral.status === 'active'
                                                ? 'bg-green-500/20 text-green-400'
                                                : 'bg-yellow-500/20 text-yellow-400'
                                                }`}>
                                                {referral.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-white">{referral.total_trades}</td>
                                        <td className="py-4 px-4 text-green-400">${referral.commission_earned.toFixed(2)}</td>
                                        <td className="py-4 px-4 text-dark-300">
                                            {new Date(referral.created_at).toLocaleDateString()}
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Commission History */}
            <div className="card">
                <h3 className="text-lg font-bold text-white mb-4">Commission History</h3>
                {commissions.length === 0 ? (
                    <div className="text-center py-8 text-dark-400">No commission history yet</div>
                ) : (
                    <div className="space-y-3">
                        {commissions.slice(0, 10).map((commission) => (
                            <div
                                key={commission.id}
                                className="flex items-center justify-between p-4 bg-dark-700/30 rounded-xl"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${commission.status === 'paid' ? 'bg-green-500' : 'bg-yellow-500'
                                        }`} />
                                    <div>
                                        <p className="text-white font-medium capitalize">{commission.type} Commission</p>
                                        <p className="text-dark-400 text-sm">
                                            {new Date(commission.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-green-400 font-bold">+${commission.amount.toFixed(2)}</p>
                                    <p className={`text-xs ${commission.status === 'paid' ? 'text-green-400' : 'text-yellow-400'
                                        }`}>
                                        {commission.status}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
