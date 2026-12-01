'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight } from 'lucide-react'
import { authApi } from '@/lib/api'
import { useAuthStore } from '@/stores/auth.store'
import ThemeToggle from '@/components/ThemeToggle'

export default function LoginPage() {
    const router = useRouter()
    const { setAuth } = useAuthStore()

    const [formData, setFormData] = useState({
        email: '',
        password: '',
        two_factor_code: '',
    })
    const [showPassword, setShowPassword] = useState(false)
    const [requires2FA, setRequires2FA] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const response = await authApi.login({
                email: formData.email,
                password: formData.password,
                two_factor_code: requires2FA ? formData.two_factor_code : undefined,
            })

            if (response.requires_2fa) {
                setRequires2FA(true)
                setLoading(false)
                return
            }

            // Store auth data
            setAuth(response.user, response.access_token, response.refresh_token)

            // Redirect based on role
            if (['super_admin', 'admin', 'employee'].includes(response.user.role)) {
                router.push('/admin/dashboard')
            } else {
                router.push('/dashboard')
            }
        } catch (err: any) {
            setError(err.message || 'Login failed. Please check your credentials.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-6 py-12 dark-layout">
            {/* Theme Toggle - Fixed Position */}
            <div className="fixed top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* Background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card w-full max-w-md relative z-10"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <Link href="/" className="text-3xl font-bold text-gradient inline-block mb-2">
                        CryptoTrade
                    </Link>
                    <p className="text-dark-400">Welcome back! Sign in to continue.</p>
                    <p className="text-xs text-dark-500 mt-2">
                        Demo: demo@cryptotrade.demo / Demo123! · Admin: admin@cryptoplatform.com / Admin123!
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="label">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                            <input
                                type="email"
                                className="input pl-12"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="label">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="input pl-12 pr-12"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                            <button
                                type="button"
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* 2FA Code */}
                    {requires2FA && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                        >
                            <label className="label">2FA Code</label>
                            <input
                                type="text"
                                className="input text-center text-2xl tracking-widest"
                                placeholder="000000"
                                maxLength={6}
                                value={formData.two_factor_code}
                                onChange={(e) => setFormData({ ...formData, two_factor_code: e.target.value })}
                                required
                            />
                            <p className="text-sm text-dark-400 mt-2">
                                Enter the 6-digit code from your authenticator app
                            </p>
                        </motion.div>
                    )}

                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 text-dark-400">
                            <input type="checkbox" className="rounded border-dark-600" />
                            Remember me
                        </label>
                        <Link href="/forgot-password" className="text-primary-400 hover:underline">
                            Forgot password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary w-full py-4"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Signing in...
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                Sign In <ArrowRight className="w-5 h-5" />
                            </span>
                        )}
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center text-dark-400 mt-6">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-primary-400 hover:underline font-medium">
                        Sign up
                    </Link>
                </p>
            </motion.div>
        </div>
    )
}
