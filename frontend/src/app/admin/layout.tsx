'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    Users,
    Wallet,
    TrendingUp,
    Clock,
    FileText,
    Settings,
    LogOut,
    Menu,
    Bell,
    Shield,
    MessageCircle,
    Activity,
    UserCog
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { authApi } from '@/lib/api'
import ThemeToggle from '@/components/ThemeToggle'

interface AdminLayoutProps {
    children: React.ReactNode
}

const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/clients', label: 'Clients', icon: Users },
    { href: '/admin/employees', label: 'Employees', icon: UserCog },
    { href: '/admin/online', label: 'Online Users', icon: Activity },
    { href: '/admin/trades', label: 'Trades', icon: TrendingUp },
    { href: '/admin/transactions', label: 'Transactions', icon: Wallet },
    { href: '/admin/pending', label: 'Pending', icon: Clock },
    { href: '/admin/commissions', label: 'Commissions', icon: Users },
    { href: '/admin/chat', label: 'Chat Inbox', icon: MessageCircle },
    { href: '/admin/logs', label: 'Audit Logs', icon: FileText },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout({ children }: AdminLayoutProps) {
    const pathname = usePathname()
    const router = useRouter()
    const { user, accessToken, logout, isAuthenticated } = useAuthStore()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login')
            return
        }
        // Check if user has admin access
        if (!['super_admin', 'admin', 'employee'].includes(user?.role || '')) {
            router.push('/dashboard')
        }
    }, [isAuthenticated, user, router])

    const handleLogout = async () => {
        try {
            if (accessToken) {
                await authApi.logout(accessToken)
            }
        } catch (e) { }
        logout()
        router.push('/')
    }

    if (!isAuthenticated || !user || !['super_admin', 'admin', 'employee'].includes(user.role)) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    const getRoleBadge = () => {
        const badges: Record<string, { color: string; label: string }> = {
            super_admin: { color: 'bg-danger-500/20 text-danger-400', label: 'Super Admin' },
            admin: { color: 'bg-primary-500/20 text-primary-400', label: 'Admin' },
            employee: { color: 'bg-success-500/20 text-success-400', label: 'Employee' },
        }
        return badges[user.role] || { color: 'bg-dark-700', label: user.role }
    }

    const badge = getRoleBadge()

    return (
        <div className="min-h-screen flex dark-layout overflow-x-hidden">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-700/50 transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="px-6 py-4 h-[73px] flex items-center border-b border-dark-700/50">
                        <Link href="/admin/dashboard" className="flex items-center gap-2">
                            <Shield className="w-6 h-6 text-primary-500" />
                            <span className="text-lg font-bold">CRM Panel</span>
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                        ? 'bg-primary-500/10 text-primary-400 border border-primary-500/30'
                                        : 'text-dark-300 hover:bg-dark-800 hover:text-white'
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    {item.label}
                                </Link>
                            )
                        })}
                    </nav>

                    {/* User Info */}
                    <div className="p-4 border-t border-dark-700/50 space-y-1">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 text-xs font-semibold shrink-0">
                                {user.first_name[0]}{user.last_name[0]}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate text-white">{user.first_name} {user.last_name}</p>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${badge.color}`}>
                                    {badge.label}
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 w-full px-4 py-1.5 text-xs text-dark-400 hover:text-danger-400 rounded-lg hover:bg-dark-800 transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </aside>

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen lg:pl-64">
                <header className="sticky top-0 z-30 bg-dark-900/80 backdrop-blur-xl border-b border-dark-700/50 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 text-dark-400 hover:text-white"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="flex-1" />
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard" className="text-sm text-dark-400 hover:text-white">
                                Client View →
                            </Link>
                            <ThemeToggle />
                            <button className="relative p-2 text-dark-400 hover:text-white">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full" />
                            </button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6">
                    {children}
                </main>
            </div>
        </div>
    )
}
