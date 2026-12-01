'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    Plus,
    Search,
    TrendingUp,
    DollarSign,
    X,
    Wallet,
    ArrowUpRight,
    ArrowDownRight,
    RefreshCw
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { employeesApi } from '@/lib/api'

interface Client {
    id: string
    email: string
    first_name: string
    last_name: string
    phone?: string
    role: string
    status: string
    managed_by?: string
    created_at: string
    wallets?: { currency: string; balance: number; available_balance: number }[]
}

export default function ClientsPage() {
    const { accessToken } = useAuthStore()
    const [clients, setClients] = useState<Client[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    const [showRegisterModal, setShowRegisterModal] = useState(false)
    const [showTradeModal, setShowTradeModal] = useState(false)
    const [showFundsModal, setShowFundsModal] = useState(false)
    const [selectedClient, setSelectedClient] = useState<Client | null>(null)

    const [registerForm, setRegisterForm] = useState({
        email: '', password: '', first_name: '', last_name: '', phone: '', notes: ''
    })
    const [tradeForm, setTradeForm] = useState({
        symbol: 'BTC', type: 'spot' as 'spot' | 'futures', side: 'buy' as 'buy' | 'sell',
        amount: 0, leverage: 1, notes: ''
    })
    const [fundsForm, setFundsForm] = useState({
        action: 'add' as 'add' | 'remove', amount: 0, currency: 'USDT', reason: '', notes: ''
    })
    const [submitLoading, setSubmitLoading] = useState(false)
    const [error, setError] = useState('')

    const fetchClients = async () => {
        if (!accessToken) return
        try {
            const data = await employeesApi.getClients(accessToken)
            setClients(data)
        } catch (error) {
            console.error('Failed to fetch clients:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchClients()
    }, [accessToken])

    const handleRegisterClient = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitLoading(true)
        setError('')
        try {
            await employeesApi.registerClient(accessToken!, registerForm)
            setShowRegisterModal(false)
            setRegisterForm({ email: '', password: '', first_name: '', last_name: '', phone: '', notes: '' })
            fetchClients()
        } catch (err: any) {
            setError(err.message)
        } finally {
            setSubmitLoading(false)
        }
    }

    const handleTradeOnBehalf = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedClient) return
        setSubmitLoading(true)
        setError('')
        try {
            await employeesApi.tradeOnBehalf(accessToken!, selectedClient.id, tradeForm)
            setShowTradeModal(false)
            setTradeForm({ symbol: 'BTC', type: 'spot', side: 'buy', amount: 0, leverage: 1, notes: '' })
            fetchClients()
        } catch (err: any) {
            setError(err.message)
        } finally {
            setSubmitLoading(false)
        }
    }

    const handleAdjustFunds = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedClient) return
        setSubmitLoading(true)
        setError('')
        try {
            await employeesApi.adjustFunds(accessToken!, selectedClient.id, fundsForm)
            setShowFundsModal(false)
            setFundsForm({ action: 'add', amount: 0, currency: 'USDT', reason: '', notes: '' })
            fetchClients()
        } catch (err: any) {
            setError(err.message)
        } finally {
            setSubmitLoading(false)
        }
    }

    const filteredClients = clients.filter(client =>
        client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.last_name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getWalletBalance = (client: Client) => {
        const usdtWallet = client.wallets?.find(w => w.currency === 'USDT')
        return usdtWallet?.balance || 0
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Client Management</h1>
                    <p className="text-dark-400">Manage clients and perform CRM actions</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchClients} className="btn btn-secondary"><RefreshCw className="w-4 h-4" /></button>
                    <button onClick={() => setShowRegisterModal(true)} className="btn btn-primary flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Register Client
                    </button>
                </div>
            </div>

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input type="text" placeholder="Search clients..." value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)} className="input pl-12" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Clients</p>
                            <p className="text-2xl font-bold text-white">{clients.length}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                            <DollarSign className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Balance</p>
                            <p className="text-2xl font-bold text-white">${clients.reduce((sum, c) => sum + getWalletBalance(c), 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Active Trades</p>
                            <p className="text-2xl font-bold text-white">-</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700">
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Client</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Balance</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Status</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Joined</th>
                                    <th className="text-right py-3 px-4 text-dark-400 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredClients.map((client, index) => (
                                    <motion.tr key={client.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        transition={{ delay: index * 0.05 }} className="border-b border-dark-700/50 hover:bg-dark-700/30">
                                        <td className="py-4 px-4">
                                            <div>
                                                <p className="font-medium text-white">{client.first_name} {client.last_name}</p>
                                                <p className="text-sm text-dark-400">{client.email}</p>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <p className="font-medium text-white">${getWalletBalance(client).toLocaleString()}</p>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${client.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                                {client.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-dark-300">{new Date(client.created_at).toLocaleDateString()}</td>
                                        <td className="py-4 px-4">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => { setSelectedClient(client); setShowTradeModal(true) }}
                                                    className="p-2 hover:bg-primary-500/10 rounded-lg text-primary-400" title="Trade">
                                                    <TrendingUp className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => { setSelectedClient(client); setShowFundsModal(true) }}
                                                    className="p-2 hover:bg-green-500/10 rounded-lg text-green-400" title="Adjust Funds">
                                                    <Wallet className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Register Modal */}
            {showRegisterModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card w-full max-w-md">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Register New Client</h2>
                            <button onClick={() => setShowRegisterModal(false)} className="text-dark-400 hover:text-white"><X className="w-5 h-5" /></button>
                        </div>
                        {error && <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-4">{error}</div>}
                        <form onSubmit={handleRegisterClient} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="label">First Name</label><input type="text" className="input" value={registerForm.first_name} onChange={(e) => setRegisterForm({ ...registerForm, first_name: e.target.value })} required /></div>
                                <div><label className="label">Last Name</label><input type="text" className="input" value={registerForm.last_name} onChange={(e) => setRegisterForm({ ...registerForm, last_name: e.target.value })} required /></div>
                            </div>
                            <div><label className="label">Email</label><input type="email" className="input" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} required /></div>
                            <div><label className="label">Password</label><input type="password" className="input" value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} required minLength={8} /></div>
                            <div><label className="label">Phone (Optional)</label><input type="tel" className="input" value={registerForm.phone} onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })} /></div>
                            <button type="submit" disabled={submitLoading} className="btn btn-primary w-full">{submitLoading ? 'Registering...' : 'Register Client'}</button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Trade Modal */}
            {showTradeModal && selectedClient && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card w-full max-w-md">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Trade for {selectedClient.first_name}</h2>
                            <button onClick={() => setShowTradeModal(false)} className="text-dark-400 hover:text-white"><X className="w-5 h-5" /></button>
                        </div>
                        {error && <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-4">{error}</div>}
                        <form onSubmit={handleTradeOnBehalf} className="space-y-4">
                            <div><label className="label">Symbol</label><select className="input" value={tradeForm.symbol} onChange={(e) => setTradeForm({ ...tradeForm, symbol: e.target.value })}>
                                <option value="BTC">Bitcoin (BTC)</option><option value="ETH">Ethereum (ETH)</option><option value="SOL">Solana (SOL)</option><option value="XRP">XRP</option>
                            </select></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="label">Type</label><select className="input" value={tradeForm.type} onChange={(e) => setTradeForm({ ...tradeForm, type: e.target.value as 'spot' | 'futures' })}><option value="spot">Spot</option><option value="futures">Futures</option></select></div>
                                <div><label className="label">Side</label><select className="input" value={tradeForm.side} onChange={(e) => setTradeForm({ ...tradeForm, side: e.target.value as 'buy' | 'sell' })}><option value="buy">Buy</option><option value="sell">Sell</option></select></div>
                            </div>
                            <div><label className="label">Amount (USDT)</label><input type="number" className="input" value={tradeForm.amount} onChange={(e) => setTradeForm({ ...tradeForm, amount: parseFloat(e.target.value) || 0 })} min="1" required /></div>
                            {tradeForm.type === 'futures' && (<div><label className="label">Leverage</label><select className="input" value={tradeForm.leverage} onChange={(e) => setTradeForm({ ...tradeForm, leverage: parseInt(e.target.value) })}>{[1, 2, 5, 10, 20, 50, 100].map(l => (<option key={l} value={l}>{l}x</option>))}</select></div>)}
                            <button type="submit" disabled={submitLoading} className={`btn w-full ${tradeForm.side === 'buy' ? 'btn-success' : 'btn-danger'}`}>{submitLoading ? 'Processing...' : `${tradeForm.side.toUpperCase()} ${tradeForm.symbol}`}</button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Funds Modal */}
            {showFundsModal && selectedClient && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card w-full max-w-md">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Adjust Funds for {selectedClient.first_name}</h2>
                            <button onClick={() => setShowFundsModal(false)} className="text-dark-400 hover:text-white"><X className="w-5 h-5" /></button>
                        </div>
                        <div className="mb-4 p-4 bg-dark-700/50 rounded-xl"><p className="text-dark-400 text-sm">Current Balance</p><p className="text-2xl font-bold text-white">${getWalletBalance(selectedClient).toLocaleString()}</p></div>
                        {error && <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-4">{error}</div>}
                        <form onSubmit={handleAdjustFunds} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <button type="button" onClick={() => setFundsForm({ ...fundsForm, action: 'add' })} className={`p-4 rounded-xl border-2 flex items-center justify-center gap-2 ${fundsForm.action === 'add' ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-dark-600 text-dark-400'}`}><ArrowUpRight className="w-5 h-5" />Add</button>
                                <button type="button" onClick={() => setFundsForm({ ...fundsForm, action: 'remove' })} className={`p-4 rounded-xl border-2 flex items-center justify-center gap-2 ${fundsForm.action === 'remove' ? 'border-red-500 bg-red-500/10 text-red-400' : 'border-dark-600 text-dark-400'}`}><ArrowDownRight className="w-5 h-5" />Remove</button>
                            </div>
                            <div><label className="label">Amount</label><input type="number" className="input" value={fundsForm.amount} onChange={(e) => setFundsForm({ ...fundsForm, amount: parseFloat(e.target.value) || 0 })} min="1" required /></div>
                            <div><label className="label">Reason</label><input type="text" className="input" placeholder="e.g., Manual deposit, Bonus" value={fundsForm.reason} onChange={(e) => setFundsForm({ ...fundsForm, reason: e.target.value })} required /></div>
                            <button type="submit" disabled={submitLoading} className={`btn w-full ${fundsForm.action === 'add' ? 'btn-success' : 'btn-danger'}`}>{submitLoading ? 'Processing...' : `${fundsForm.action === 'add' ? 'Add' : 'Remove'} $${fundsForm.amount}`}</button>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    )
}
