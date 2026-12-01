'use client'

import { useState } from 'react'
import { User, Shield, Bell, Key, Copy, Check } from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { authApi } from '@/lib/api'

export default function SettingsPage() {
    const { user, accessToken } = useAuthStore()
    const [copied, setCopied] = useState(false)
    const [loading2FA, setLoading2FA] = useState(false)

    const copyReferralCode = () => {
        if (user?.referral_code) {
            navigator.clipboard.writeText(user.referral_code)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    const setup2FA = async () => {
        if (!accessToken) return
        setLoading2FA(true)

        try {
            const data = await authApi.setup2FA(accessToken)
            alert('Scan this QR code with your authenticator app:\n' + data.secret)
        } catch (error) {
            alert('Failed to setup 2FA')
        } finally {
            setLoading2FA(false)
        }
    }

    return (
        <div className="space-y-6 max-w-2xl">
            <h1 className="text-3xl font-bold">Settings</h1>

            {/* Profile */}
            <div className="card">
                <div className="flex items-center gap-3 mb-6">
                    <User className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Profile</h2>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <div>
                        <label className="label">First Name</label>
                        <input type="text" className="input" value={user?.first_name || ''} readOnly />
                    </div>
                    <div>
                        <label className="label">Last Name</label>
                        <input type="text" className="input" value={user?.last_name || ''} readOnly />
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Email</label>
                        <input type="email" className="input" value={user?.email || ''} readOnly />
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Phone</label>
                        <input type="tel" className="input" value={user?.phone || 'Not set'} readOnly />
                    </div>
                </div>
            </div>

            {/* Referral */}
            <div className="card">
                <div className="flex items-center gap-3 mb-6">
                    <Key className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Referral</h2>
                </div>

                <div>
                    <label className="label">Your Referral Code</label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            className="input font-mono"
                            value={user?.referral_code || ''}
                            readOnly
                        />
                        <button onClick={copyReferralCode} className="btn btn-secondary px-4">
                            {copied ? <Check className="w-5 h-5 text-success-400" /> : <Copy className="w-5 h-5" />}
                        </button>
                    </div>
                    <p className="text-sm text-dark-400 mt-2">
                        Share this code with friends to earn commissions
                    </p>
                </div>
            </div>

            {/* Security */}
            <div className="card">
                <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Security</h2>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-dark-800/50 rounded-xl">
                        <div>
                            <p className="font-medium">Two-Factor Authentication</p>
                            <p className="text-sm text-dark-400">
                                {user?.is_2fa_enabled ? 'Enabled' : 'Add an extra layer of security'}
                            </p>
                        </div>
                        {user?.is_2fa_enabled ? (
                            <span className="px-3 py-1 bg-success-500/20 text-success-400 rounded-lg text-sm">
                                Enabled
                            </span>
                        ) : (
                            <button
                                onClick={setup2FA}
                                disabled={loading2FA}
                                className="btn btn-primary py-2"
                            >
                                {loading2FA ? 'Setting up...' : 'Enable'}
                            </button>
                        )}
                    </div>

                    <div className="flex items-center justify-between p-4 bg-dark-800/50 rounded-xl">
                        <div>
                            <p className="font-medium">Password</p>
                            <p className="text-sm text-dark-400">Last changed: Never</p>
                        </div>
                        <button className="btn btn-secondary py-2">Change</button>
                    </div>
                </div>
            </div>

            {/* Notifications */}
            <div className="card">
                <div className="flex items-center gap-3 mb-6">
                    <Bell className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Notifications</h2>
                </div>

                <div className="space-y-4">
                    {[
                        { label: 'Email notifications', desc: 'Receive updates via email' },
                        { label: 'Trade alerts', desc: 'Get notified when trades execute' },
                        { label: 'Price alerts', desc: 'Alerts for significant price changes' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{item.label}</p>
                                <p className="text-sm text-dark-400">{item.desc}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-dark-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
