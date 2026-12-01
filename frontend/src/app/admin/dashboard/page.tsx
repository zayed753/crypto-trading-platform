'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    TrendingUp,
    Wallet,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
    Activity
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { usersApi, walletApi, tradesApi } from '@/lib/api'

interface DashboardStats {
    totalClients: number
    activeUsers: number
    openTrades: number
    pendingTransactions: number
    todayVolume: number
    todayPnl: number
}

function StatCard({
    title,
    value,
    icon: Icon,
    change,
    positive = true,
    color = 'primary'
}: {
    title: string
    value: string | number
    icon: any
    change?: string
    positive?: boolean
    color?: 'primary' | 'success' | 'danger' | 'warning'
}) {
    const colors = {
        primary: 'bg-primary-500/10 text-primary-400',
        success: 'bg-success-500/10 text-success-400',
        danger: 'bg-danger-500/10 text-danger-400',
        warning: 'bg-yellow-500/10 text-yellow-400',
    }

    return (
        <div className="card">
            <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${colors[color]}`}>
                    <Icon className="w-6 h-6" />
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

export default function AdminDashboard() {
    const { user, accessToken } = useAuthStore()
    const [stats, setStats] = useState<DashboardStats>({
        totalClients: 0,
        activeUsers: 0,
        openTrades: 0,
        pendingTransactions: 0,
        todayVolume: 0,
        todayPnl: 0,
    })
    const [recentActivity, setRecentActivity] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchStats() {
            if (!accessToken) return

            try {
                const users = await usersApi.getAll(accessToken)
                const clients = users.filter((u: { role: string }) => u.role === 'client')
                setStats(prev => ({ ...prev, totalClients: clients.length }))

                const pending = await walletApi.getPending(accessToken)
                setStats(prev => ({ ...prev, pendingTransactions: pending.length }))

                const trades = await tradesApi.getAllOpen(accessToken)
                setStats(prev => ({ ...prev, openTrades: trades.length }))
            } catch (error) {
                console.error('Failed to fetch stats')
            } finally {
                setLoading(false)
            }
        }
        fetchStats()
    }, [accessToken])

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Admin Dashboard</h1>
                <p className="text-dark-400">Welcome back, {user?.first_name}. Here's your overview.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Clients"
                    value={stats.totalClients}
                    icon={Users}
                    color="primary"
                />
                <StatCard
                    title="Open Trades"
                    value={stats.openTrades}
                    icon={TrendingUp}
                    color="success"
                />
                <StatCard
                    title="Pending Transactions"
                    value={stats.pendingTransactions}
                    icon={Clock}
                    color="warning"
                />
                <StatCard
                    title="Today's Volume"
                    value={`$${stats.todayVolume.toLocaleString()}`}
                    icon={Wallet}
                    change="+0%"
                    positive={true}
                    color="primary"
                />
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-4">
                <a href="/admin/pending" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-yellow-500/10 rounded-xl">
                        <Clock className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Review Pending</h3>
                        <p className="text-sm text-dark-400">{stats.pendingTransactions} transactions waiting</p>
                    </div>
                </a>

                <a href="/admin/clients" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-primary-500/10 rounded-xl">
                        <Users className="w-6 h-6 text-primary-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Manage Clients</h3>
                        <p className="text-sm text-dark-400">View and edit client accounts</p>
                    </div>
                </a>

                <a href="/admin/trades" className="card-hover flex items-center gap-4 group">
                    <div className="p-4 bg-success-500/10 rounded-xl">
                        <TrendingUp className="w-6 h-6 text-success-400" />
                    </div>
                    <div>
                        <h3 className="font-semibold">Open Trades</h3>
                        <p className="text-sm text-dark-400">{stats.openTrades} active positions</p>
                    </div>
                </a>
            </div>

            {/* Recent Activity */}
            <div className="card">
                <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
                <div className="text-center py-8 text-dark-400">
                    <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Activity log coming soon</p>
                </div>
            </div>
        </div>
    )
}
