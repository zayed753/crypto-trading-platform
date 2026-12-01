'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    TrendingUp,
    Shield,
    Clock,
    DollarSign,
    Percent,
    CheckCircle,
    XCircle,
    Loader2,
    ArrowRight,
    Wallet,
    PiggyBank,
    ChevronRight
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { investmentsApi } from '@/lib/api'

interface InvestmentPlan {
    id: string
    name: string
    type: 'investment' | 'insurance'
    description: string
    min_amount: number
    max_amount: number
    duration: '3_months' | '6_months' | '1_year'
    interest_rate: number
}

interface Investment {
    id: string
    type: 'investment' | 'insurance'
    plan_name: string
    amount: number
    currency: string
    duration: string
    interest_rate: number
    expected_return: number
    status: 'pending' | 'active' | 'matured' | 'cancelled'
    start_date: string
    end_date: string
    auto_renew: boolean
}

interface InvestmentStats {
    totalInvested: number
    activeInvestments: number
    totalReturns: number
    pendingPayouts: number
}

export default function InvestmentsPage() {
    const { accessToken } = useAuthStore()
    const [activeTab, setActiveTab] = useState<'plans' | 'my'>('plans')
    const [plans, setPlans] = useState<InvestmentPlan[]>([])
    const [investments, setInvestments] = useState<Investment[]>([])
    const [stats, setStats] = useState<InvestmentStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null)
    const [investAmount, setInvestAmount] = useState('')
    const [autoRenew, setAutoRenew] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [filterType, setFilterType] = useState<'all' | 'investment' | 'insurance'>('all')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        if (accessToken) {
            loadData()
        }
    }, [accessToken, activeTab])

    const loadData = async () => {
        if (!accessToken) return
        setLoading(true)
        try {
            if (activeTab === 'plans') {
                const plansData = await investmentsApi.getPlans(accessToken)
                setPlans(plansData)
            } else {
                const [investmentsData, statsData] = await Promise.all([
                    investmentsApi.getMyInvestments(accessToken),
                    investmentsApi.getMyStats(accessToken),
                ])
                setInvestments(investmentsData)
                setStats(statsData)
            }
        } catch (e) {
            console.error('Failed to load data:', e)
        } finally {
            setLoading(false)
        }
    }

    const handleInvest = async () => {
        if (!accessToken || !selectedPlan || !investAmount) return
        
        const amount = parseFloat(investAmount)
        if (isNaN(amount) || amount < selectedPlan.min_amount || amount > selectedPlan.max_amount) {
            setError(`Amount must be between $${selectedPlan.min_amount} and $${selectedPlan.max_amount}`)
            return
        }

        setSubmitting(true)
        setError('')
        try {
            await investmentsApi.create(accessToken, {
                type: selectedPlan.type,
                plan_id: selectedPlan.id,
                amount,
                auto_renew: autoRenew,
            })
            setSuccess('Investment created successfully!')
            setSelectedPlan(null)
            setInvestAmount('')
            setAutoRenew(false)
            setTimeout(() => setSuccess(''), 3000)
        } catch (e: any) {
            setError(e.message || 'Failed to create investment')
        } finally {
            setSubmitting(false)
        }
    }

    const handleCancel = async (investment: Investment) => {
        if (!accessToken || investment.status !== 'pending') return
        try {
            await investmentsApi.update(accessToken, investment.id, { status: 'cancelled' })
            loadData()
        } catch (e) {
            console.error('Failed to cancel:', e)
        }
    }

    const formatDuration = (duration: string) => {
        return duration.replace('_', ' ').replace('months', 'Months').replace('year', 'Year')
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        })
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-success-500/20 text-success-400'
            case 'pending': return 'bg-warning-500/20 text-warning-400'
            case 'matured': return 'bg-primary-500/20 text-primary-400'
            case 'cancelled': return 'bg-dark-600 text-dark-400'
            default: return 'bg-dark-600 text-dark-400'
        }
    }

    const filteredPlans = filterType === 'all' 
        ? plans 
        : plans.filter(p => p.type === filterType)

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Investments</h1>
                <p className="text-dark-400">Grow your wealth with our investment programs</p>
            </div>

            {/* Success/Error Messages */}
            <AnimatePresence>
                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-success-500/10 border border-success-500/30 text-success-400 px-4 py-3 rounded-xl flex items-center gap-3"
                    >
                        <CheckCircle className="w-5 h-5" />
                        {success}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-dark-700/50 pb-4">
                <button
                    onClick={() => setActiveTab('plans')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        activeTab === 'plans'
                            ? 'bg-primary-500 text-white'
                            : 'bg-dark-800 text-dark-400 hover:text-white'
                    }`}
                >
                    <PiggyBank className="w-4 h-4 inline-block mr-2" />
                    Investment Plans
                </button>
                <button
                    onClick={() => setActiveTab('my')}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        activeTab === 'my'
                            ? 'bg-primary-500 text-white'
                            : 'bg-dark-800 text-dark-400 hover:text-white'
                    }`}
                >
                    <Wallet className="w-4 h-4 inline-block mr-2" />
                    My Investments
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                </div>
            ) : activeTab === 'plans' ? (
                /* Plans View */
                <div className="space-y-6">
                    {/* Filters */}
                    <div className="flex gap-2">
                        {(['all', 'investment', 'insurance'] as const).map((type) => (
                            <button
                                key={type}
                                onClick={() => setFilterType(type)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    filterType === type
                                        ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                                        : 'bg-dark-800 text-dark-400 hover:text-white'
                                }`}
                            >
                                {type === 'all' ? 'All Plans' : type.charAt(0).toUpperCase() + type.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Plans Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredPlans.map((plan) => (
                            <motion.div
                                key={plan.id}
                                whileHover={{ scale: 1.02 }}
                                className="card relative overflow-hidden"
                            >
                                {/* Type Badge */}
                                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-medium ${
                                    plan.type === 'investment'
                                        ? 'bg-primary-500/20 text-primary-400'
                                        : 'bg-accent-500/20 text-accent-400'
                                }`}>
                                    {plan.type === 'investment' ? (
                                        <><TrendingUp className="w-3 h-3 inline-block mr-1" /> Investment</>
                                    ) : (
                                        <><Shield className="w-3 h-3 inline-block mr-1" /> Insurance</>
                                    )}
                                </div>

                                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                                <p className="text-dark-400 text-sm mb-6">{plan.description}</p>

                                {/* Stats */}
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div>
                                        <div className="flex items-center gap-2 text-dark-400 text-sm mb-1">
                                            <Percent className="w-4 h-4" />
                                            Returns
                                        </div>
                                        <p className="text-2xl font-bold text-success-400">
                                            {plan.interest_rate}%
                                            <span className="text-sm text-dark-400 font-normal"> /year</span>
                                        </p>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 text-dark-400 text-sm mb-1">
                                            <Clock className="w-4 h-4" />
                                            Duration
                                        </div>
                                        <p className="text-lg font-semibold">{formatDuration(plan.duration)}</p>
                                    </div>
                                </div>

                                <div className="text-sm text-dark-400 mb-4">
                                    <DollarSign className="w-4 h-4 inline-block mr-1" />
                                    Min: ${plan.min_amount.toLocaleString()} — Max: ${plan.max_amount.toLocaleString()}
                                </div>

                                <button
                                    onClick={() => setSelectedPlan(plan)}
                                    className="w-full btn-primary flex items-center justify-center gap-2"
                                >
                                    Invest Now
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            ) : (
                /* My Investments View */
                <div className="space-y-6">
                    {/* Stats Cards */}
                    {stats && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="card">
                                <p className="text-dark-400 text-sm mb-1">Total Invested</p>
                                <p className="text-2xl font-bold">${stats.totalInvested.toLocaleString()}</p>
                            </div>
                            <div className="card">
                                <p className="text-dark-400 text-sm mb-1">Active Investments</p>
                                <p className="text-2xl font-bold">{stats.activeInvestments}</p>
                            </div>
                            <div className="card">
                                <p className="text-dark-400 text-sm mb-1">Total Returns</p>
                                <p className="text-2xl font-bold text-success-400">+${stats.totalReturns.toLocaleString()}</p>
                            </div>
                            <div className="card">
                                <p className="text-dark-400 text-sm mb-1">Pending Payouts</p>
                                <p className="text-2xl font-bold text-primary-400">${stats.pendingPayouts.toLocaleString()}</p>
                            </div>
                        </div>
                    )}

                    {/* Investments List */}
                    {investments.length === 0 ? (
                        <div className="text-center py-16 card">
                            <PiggyBank className="w-16 h-16 mx-auto text-dark-500 mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No investments yet</h3>
                            <p className="text-dark-400 mb-6">Start building your portfolio today</p>
                            <button
                                onClick={() => setActiveTab('plans')}
                                className="btn-primary inline-flex items-center gap-2"
                            >
                                View Plans
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {investments.map((inv) => (
                                <div key={inv.id} className="card">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${
                                                inv.type === 'investment'
                                                    ? 'bg-primary-500/10 text-primary-400'
                                                    : 'bg-accent-500/10 text-accent-400'
                                            }`}>
                                                {inv.type === 'investment' ? (
                                                    <TrendingUp className="w-6 h-6" />
                                                ) : (
                                                    <Shield className="w-6 h-6" />
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold">{inv.plan_name}</h4>
                                                <p className="text-sm text-dark-400">
                                                    {formatDuration(inv.duration)} • {inv.interest_rate}% APY
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(inv.status)}`}>
                                            {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-dark-700/50">
                                        <div>
                                            <p className="text-xs text-dark-400">Invested</p>
                                            <p className="font-semibold">${inv.amount.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-dark-400">Expected Return</p>
                                            <p className="font-semibold text-success-400">${inv.expected_return.toLocaleString()}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-dark-400">Start Date</p>
                                            <p className="font-semibold">{formatDate(inv.start_date)}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-dark-400">End Date</p>
                                            <p className="font-semibold">{formatDate(inv.end_date)}</p>
                                        </div>
                                    </div>

                                    {inv.status === 'pending' && (
                                        <div className="mt-4 pt-4 border-t border-dark-700/50 flex justify-end">
                                            <button
                                                onClick={() => handleCancel(inv)}
                                                className="text-danger-400 hover:text-danger-300 text-sm font-medium"
                                            >
                                                Cancel Investment
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Investment Modal */}
            <AnimatePresence>
                {selectedPlan && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                        onClick={() => setSelectedPlan(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-dark-900 rounded-2xl p-6 w-full max-w-md border border-dark-700"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-2xl font-bold mb-2">Invest in {selectedPlan.name}</h2>
                            <p className="text-dark-400 mb-6">{selectedPlan.description}</p>

                            {error && (
                                <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-4 flex items-center gap-2">
                                    <XCircle className="w-5 h-5" />
                                    {error}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Investment Amount</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-dark-400">$</span>
                                        <input
                                            type="number"
                                            value={investAmount}
                                            onChange={(e) => setInvestAmount(e.target.value)}
                                            placeholder={`${selectedPlan.min_amount} - ${selectedPlan.max_amount}`}
                                            className="w-full bg-dark-800 border border-dark-600 rounded-xl pl-8 pr-4 py-3 focus:outline-none focus:border-primary-500"
                                        />
                                    </div>
                                    <p className="text-xs text-dark-400 mt-1">
                                        Min: ${selectedPlan.min_amount} — Max: ${selectedPlan.max_amount}
                                    </p>
                                </div>

                                <div className="bg-dark-800 rounded-xl p-4">
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-dark-400">Duration</span>
                                        <span>{formatDuration(selectedPlan.duration)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-dark-400">Interest Rate</span>
                                        <span className="text-success-400">{selectedPlan.interest_rate}% /year</span>
                                    </div>
                                    {investAmount && parseFloat(investAmount) >= selectedPlan.min_amount && (
                                        <div className="flex justify-between text-sm pt-2 border-t border-dark-600">
                                            <span className="text-dark-400">Expected Return</span>
                                            <span className="font-semibold text-success-400">
                                                ${(parseFloat(investAmount) * (1 + selectedPlan.interest_rate / 100 * (selectedPlan.duration === '3_months' ? 0.25 : selectedPlan.duration === '6_months' ? 0.5 : 1))).toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={autoRenew}
                                        onChange={(e) => setAutoRenew(e.target.checked)}
                                        className="w-5 h-5 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500"
                                    />
                                    <span className="text-sm">Auto-renew at maturity</span>
                                </label>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setSelectedPlan(null)}
                                        className="flex-1 px-4 py-3 bg-dark-700 hover:bg-dark-600 rounded-xl font-medium transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleInvest}
                                        disabled={submitting || !investAmount}
                                        className="flex-1 btn-primary disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {submitting ? (
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <>
                                                Confirm Investment
                                                <ArrowRight className="w-4 h-4" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
