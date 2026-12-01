'use client'

import { Settings, Shield, Users, Bell, Globe } from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'

export default function AdminSettingsPage() {
    const { user } = useAuthStore()
    const isSuperAdmin = user?.role === 'super_admin'

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-3xl font-bold mb-1">Settings</h1>
                <p className="text-dark-400">System and platform configuration</p>
            </div>

            {/* Platform Settings (Super Admin Only) */}
            {isSuperAdmin && (
                <div className="card">
                    <div className="flex items-center gap-3 mb-6">
                        <Globe className="w-5 h-5 text-primary-400" />
                        <h2 className="text-xl font-semibold">Platform Settings</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Registration</p>
                                <p className="text-sm text-dark-400">Allow new user registrations</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-dark-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Trading</p>
                                <p className="text-sm text-dark-400">Enable trading functionality</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-dark-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>

                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Withdrawals</p>
                                <p className="text-sm text-dark-400">Allow withdrawal requests</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-dark-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {/* User Management */}
            {isSuperAdmin && (
                <div className="card">
                    <div className="flex items-center gap-3 mb-6">
                        <Users className="w-5 h-5 text-primary-400" />
                        <h2 className="text-xl font-semibold">User Management</h2>
                    </div>

                    <div className="space-y-3">
                        <a href="/admin/clients" className="block p-4 bg-dark-800/50 rounded-xl hover:bg-dark-700/50 transition-colors">
                            <p className="font-medium">Manage Users</p>
                            <p className="text-sm text-dark-400">View, edit, and manage all users</p>
                        </a>
                        <a href="#" className="block p-4 bg-dark-800/50 rounded-xl hover:bg-dark-700/50 transition-colors">
                            <p className="font-medium">Create Employee</p>
                            <p className="text-sm text-dark-400">Add new admin or employee accounts</p>
                        </a>
                    </div>
                </div>
            )}

            {/* Security */}
            <div className="card">
                <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-5 h-5 text-primary-400" />
                    <h2 className="text-xl font-semibold">Security</h2>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-dark-800/50 rounded-xl">
                        <div>
                            <p className="font-medium">Your 2FA</p>
                            <p className="text-sm text-dark-400">
                                {user?.is_2fa_enabled ? 'Enabled' : 'Not enabled'}
                            </p>
                        </div>
                        {user?.is_2fa_enabled ? (
                            <span className="px-3 py-1 bg-success-500/20 text-success-400 rounded-lg text-sm">Active</span>
                        ) : (
                            <button className="btn btn-primary py-2">Enable</button>
                        )}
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
                        { label: 'New registrations', desc: 'Get notified when users register' },
                        { label: 'Pending transactions', desc: 'Alerts for deposits/withdrawals' },
                        { label: 'Large trades', desc: 'Notifications for significant trades' },
                    ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">{item.label}</p>
                                <p className="text-sm text-dark-400">{item.desc}</p>
                            </div>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" defaultChecked />
                                <div className="w-11 h-6 bg-dark-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-500"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
