'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    TrendingUp,
    Wallet,
    History,
    GraduationCap,
    Settings,
    LogOut,
    Menu,
    X,
    Bell,
    PiggyBank,
    Users2,
    Shield
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { authApi } from '@/lib/api'
import ChatWidget from '@/components/chat/ChatWidget'
import ThemeToggle from '@/components/ThemeToggle'

interface DashboardLayoutProps {
    children: React.ReactNode
}

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/trade', label: 'Trade', icon: TrendingUp },
    { href: '/dashboard/wallet', label: 'Wallet', icon: Wallet },
    { href: '/dashboard/investments', label: 'Investments', icon: PiggyBank },
    { href: '/dashboard/agent', label: 'Referrals', icon: Users2 },
    { href: '/dashboard/history', label: 'History', icon: History },
    { href: '/dashboard/learn', label: 'Learn', icon: GraduationCap },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const pathname = usePathname()
    const router = useRouter()
    const { user, accessToken, logout, isAuthenticated } = useAuthStore()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login')
        }
    }, [isAuthenticated, router])

    const handleLogout = async () => {
        try {
            if (accessToken) {
                await authApi.logout(accessToken)
            }
        } catch (e) {
            // Ignore logout errors
        }
        logout()
        router.push('/')
    }

    if (!isAuthenticated || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen flex dark-layout overflow-x-hidden text-dark-100">
            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-dark-900 border-r border-dark-700/50 transform transition-transform lg:translate-x-0 overflow-hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="px-6 py-4 h-[73px] flex items-center border-b border-dark-700/50">
                        <Link href="/dashboard" className="text-2xl font-bold text-gradient">
                            CryptoTrade
                        </Link>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
                        {navItems.map((item) => {
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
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
                {/* Top Bar */}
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
                            {['super_admin', 'admin', 'employee'].includes(user.role) && (
                                <Link
                                    href="/admin/dashboard"
                                    className="text-sm text-dark-400 hover:text-white transition-colors"
                                >
                                    Admin View →
                                </Link>
                            )}
                            <ThemeToggle />
                            <button className="relative p-2 text-dark-400 hover:text-white">
                                <Bell className="w-5 h-5" />
                                <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-6">
                    {children}
                </main>
            </div>

            {/* Chat Widget */}
            <ChatWidget />
        </div>
    )
}
