'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    RefreshCw,
    Circle,
    Monitor,
    Clock,
    Filter,
    TrendingUp
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { employeesApi } from '@/lib/api'

interface OnlineUser {
    user_id: string
    email: string
    first_name: string
    last_name: string
    role: string
    is_online: boolean
    last_activity: string
    current_page: string
}

export default function OnlineUsersPage() {
    const { accessToken } = useAuthStore()
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
    const [onlineCount, setOnlineCount] = useState({ clients: 0, employees: 0, total: 0 })
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<'all' | 'clients' | 'employees'>('all')

    const fetchOnlineUsers = async () => {
        if (!accessToken) return
        try {
            const data = await employeesApi.getOnlineUsers(accessToken)
            setOnlineUsers(data)
        } catch (error) {
            console.error('Failed to fetch online users:', error)
        }
    }

    const fetchOnlineCount = async () => {
        if (!accessToken) return
        try {
            const data = await employeesApi.getOnlineCount(accessToken)
            setOnlineCount(data)
        } catch (error) {
            console.error('Failed to fetch online count:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOnlineUsers()
        fetchOnlineCount()

        // Refresh every 30 seconds
        const interval = setInterval(() => {
            fetchOnlineUsers()
            fetchOnlineCount()
        }, 30000)

        return () => clearInterval(interval)
    }, [accessToken])

    const filteredUsers = onlineUsers.filter(user => {
        if (filter === 'all') return true
        if (filter === 'clients') return user.role === 'client'
        if (filter === 'employees') return ['super_admin', 'admin', 'employee'].includes(user.role)
        return true
    })

    const getRoleBadge = (role: string) => {
        const badges: Record<string, { color: string; label: string }> = {
            super_admin: { color: 'bg-red-500/20 text-red-400', label: 'Super Admin' },
            admin: { color: 'bg-blue-500/20 text-blue-400', label: 'Admin' },
            employee: { color: 'bg-green-500/20 text-green-400', label: 'Employee' },
            client: { color: 'bg-purple-500/20 text-purple-400', label: 'Client' },
            agent: { color: 'bg-yellow-500/20 text-yellow-400', label: 'Agent' },
        }
        return badges[role] || { color: 'bg-gray-500/20 text-gray-400', label: role }
    }

    const formatTimeAgo = (dateStr: string) => {
        const date = new Date(dateStr)
        const now = new Date()
        const diff = Math.floor((now.getTime() - date.getTime()) / 1000)

        if (diff < 60) return 'Just now'
        if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
        if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
        return date.toLocaleDateString()
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Online Users</h1>
                    <p className="text-dark-400">Real-time user presence monitoring</p>
                </div>
                <button
                    onClick={() => { fetchOnlineUsers(); fetchOnlineCount() }}
                    className="btn btn-secondary flex items-center gap-2"
                >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Online</p>
                            <p className="text-2xl font-bold text-white">{onlineCount.total}</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Clients Online</p>
                            <p className="text-2xl font-bold text-white">{onlineCount.clients}</p>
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
                            <Monitor className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Staff Online</p>
                            <p className="text-2xl font-bold text-white">{onlineCount.employees}</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-dark-400" />
                <div className="flex gap-2">
                    {(['all', 'clients', 'employees'] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-dark-700 text-dark-300 hover:bg-dark-600'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Users List */}
            <div className="card">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="text-center py-12">
                        <Users className="w-12 h-12 text-dark-500 mx-auto mb-4" />
                        <p className="text-dark-400">No users currently online</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700">
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Status</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">User</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Role</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Current Page</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Last Activity</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user, index) => {
                                    const badge = getRoleBadge(user.role)
                                    return (
                                        <motion.tr
                                            key={user.user_id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="border-b border-dark-700/50 hover:bg-dark-700/30"
                                        >
                                            <td className="py-4 px-4">
                                                <Circle className="w-3 h-3 text-green-500 fill-green-500" />
                                            </td>
                                            <td className="py-4 px-4">
                                                <div>
                                                    <p className="font-medium text-white">
                                                        {user.first_name} {user.last_name}
                                                    </p>
                                                    <p className="text-sm text-dark-400">{user.email}</p>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${badge.color}`}>
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className="text-dark-300">{user.current_page || 'Unknown'}</span>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-2 text-dark-400">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{formatTimeAgo(user.last_activity)}</span>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}
