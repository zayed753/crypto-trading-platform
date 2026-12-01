const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'

interface FetchOptions extends RequestInit {
    token?: string
}

function formatApiError(body: unknown, fallback = 'Request failed'): string {
    if (!body || typeof body !== 'object') {
        return fallback
    }
    const record = body as Record<string, unknown>
    const message = record.message
    if (Array.isArray(message)) {
        return message.join(', ')
    }
    if (typeof message === 'string') {
        return message
    }
    return fallback
}

async function fetchWithAuth(endpoint: string, options: FetchOptions = {}) {
    const { token, ...fetchOptions } = options

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    }

    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...fetchOptions,
        headers,
    })

    const body = await response.json().catch(() => ({}))

    if (!response.ok) {
        throw new Error(formatApiError(body))
    }

    return body
}

// Auth API
export const authApi = {
    register: (data: {
        email: string
        password: string
        first_name: string
        last_name: string
        phone?: string
        referral_code?: string
    }) => fetchWithAuth('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

    login: async (data: { email: string; password: string; two_factor_code?: string }) => {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
        const body = await response.json().catch(() => ({}))
        if ((body as { requires_2fa?: boolean }).requires_2fa) {
            return body
        }
        if (!response.ok) {
            throw new Error(formatApiError(body, 'Login failed'))
        }
        return body
    },

    logout: (token: string) =>
        fetchWithAuth('/auth/logout', { method: 'POST', token }),

    refreshToken: (refresh_token: string) =>
        fetchWithAuth('/auth/refresh', { method: 'POST', body: JSON.stringify({ refresh_token }) }),

    setup2FA: (token: string) =>
        fetchWithAuth('/auth/2fa/setup', { method: 'POST', token }),

    verify2FA: (token: string, code: string) =>
        fetchWithAuth('/auth/2fa/verify', { method: 'POST', token, body: JSON.stringify({ code }) }),
}

// Users API
export const usersApi = {
    getAll: (token: string, filters?: { role?: string; search?: string }) => {
        const params = new URLSearchParams()
        if (filters?.role) params.set('role', filters.role)
        if (filters?.search) params.set('search', filters.search)
        return fetchWithAuth(`/users?${params}`, { token })
    },

    getById: (token: string, id: string) =>
        fetchWithAuth(`/users/${id}`, { token }),

    create: (token: string, data: any) =>
        fetchWithAuth('/users', { method: 'POST', token, body: JSON.stringify(data) }),

    update: (token: string, id: string, data: any) =>
        fetchWithAuth(`/users/${id}`, { method: 'PATCH', token, body: JSON.stringify(data) }),

    getOnlineCount: (token: string) =>
        fetchWithAuth('/users/online-count', { token }),
}

// Prices API
export const pricesApi = {
    getAll: () => fetchWithAuth('/prices'),
    getBySymbol: (symbol: string) => fetchWithAuth(`/prices/${symbol}`),
}

// Chat API
export const chatApi = {
    // Get my conversations
    getConversations: (token: string) =>
        fetchWithAuth('/chat/conversations', { token }),

    // Get or create conversation
    createConversation: (token: string, subject?: string) =>
        fetchWithAuth('/chat/conversations', {
            method: 'POST',
            token,
            body: JSON.stringify({ subject }),
        }),

    // Get single conversation
    getConversation: (token: string, id: string) =>
        fetchWithAuth(`/chat/conversations/${id}`, { token }),

    // Get messages in conversation
    getMessages: (token: string, conversationId: string) =>
        fetchWithAuth(`/chat/conversations/${conversationId}/messages`, { token }),

    // Send message
    sendMessage: (token: string, conversationId: string, content: string) =>
        fetchWithAuth(`/chat/conversations/${conversationId}/messages`, {
            method: 'POST',
            token,
            body: JSON.stringify({ content }),
        }),

    // Get unread count
    getUnreadCount: (token: string) =>
        fetchWithAuth('/chat/unread', { token }),

    // Staff only: Get all open conversations
    getOpenConversations: (token: string) =>
        fetchWithAuth('/chat/conversations/open', { token }),

    // Staff only: Assign conversation
    assignConversation: (token: string, conversationId: string, employeeId: string) =>
        fetchWithAuth(`/chat/conversations/${conversationId}/assign`, {
            method: 'PATCH',
            token,
            body: JSON.stringify({ employee_id: employeeId }),
        }),

    // Staff only: Close conversation
    closeConversation: (token: string, conversationId: string) =>
        fetchWithAuth(`/chat/conversations/${conversationId}/close`, {
            method: 'PATCH',
            token,
        }),
}

// Investments API
export const investmentsApi = {
    // Get available plans
    getPlans: (token: string, type?: 'investment' | 'insurance') => {
        const params = type ? `?type=${type}` : ''
        return fetchWithAuth(`/investments/plans${params}`, { token })
    },

    // Get plan by ID
    getPlanById: (token: string, id: string) =>
        fetchWithAuth(`/investments/plans/${id}`, { token }),

    // Create investment
    create: (token: string, data: {
        type: 'investment' | 'insurance'
        plan_id: string
        amount: number
        currency?: string
        auto_renew?: boolean
    }) => fetchWithAuth('/investments', {
        method: 'POST',
        token,
        body: JSON.stringify(data),
    }),

    // Get my investments
    getMyInvestments: (token: string, status?: string) => {
        const params = status ? `?status=${status}` : ''
        return fetchWithAuth(`/investments/my${params}`, { token })
    },

    // Get my stats
    getMyStats: (token: string) =>
        fetchWithAuth('/investments/stats', { token }),

    // Get investment by ID
    getById: (token: string, id: string) =>
        fetchWithAuth(`/investments/${id}`, { token }),

    // Update investment
    update: (token: string, id: string, data: { auto_renew?: boolean; status?: string }) =>
        fetchWithAuth(`/investments/${id}`, {
            method: 'PATCH',
            token,
            body: JSON.stringify(data),
        }),

    // Admin: Get all investments
    getAll: (token: string, filters?: { status?: string; type?: string }) => {
        const params = new URLSearchParams()
        if (filters?.status) params.set('status', filters.status)
        if (filters?.type) params.set('type', filters.type)
        return fetchWithAuth(`/investments/all?${params}`, { token })
    },

    // Admin: Get platform stats
    getAllStats: (token: string) =>
        fetchWithAuth('/investments/all/stats', { token }),

    // Admin: Process investment
    process: (token: string, id: string, data: { action: string; notes?: string }) =>
        fetchWithAuth(`/investments/${id}/process`, {
            method: 'PATCH',
            token,
            body: JSON.stringify(data),
        }),
}

// Trades API
export const tradesApi = {
    open: (
        token: string,
        data: {
            symbol: string
            type: 'spot' | 'futures'
            side: 'buy' | 'sell'
            quantity: number
            leverage?: number
            stop_loss?: number
            take_profit?: number
        },
    ) => fetchWithAuth('/trades/open', { method: 'POST', token, body: JSON.stringify(data) }),

    close: (token: string, tradeId: string, data?: { exit_price?: number }) =>
        fetchWithAuth(`/trades/close/${tradeId}`, { method: 'POST', token, body: JSON.stringify(data || {}) }),

    // Get my open trades
    getMyOpen: (token: string) => fetchWithAuth('/trades/open', { token }),

    // Get my history
    getMyHistory: (token: string, filters?: { status?: string; symbol?: string }) => {
        const params = new URLSearchParams()
        if (filters?.status) params.set('status', filters.status)
        if (filters?.symbol) params.set('symbol', filters.symbol)
        return fetchWithAuth(`/trades/history?${params}`, { token })
    },

    // Get trade by ID
    getById: (token: string, tradeId: string) => fetchWithAuth(`/trades/${tradeId}`, { token }),

    // Admin: Get all open trades
    getAllOpen: (token: string) => fetchWithAuth('/trades/all-open', { token }),

    // Admin: Open trade for client
    openForClient: (token: string, userId: string, data: any) =>
        fetchWithAuth(`/trades/open-for/${userId}`, { method: 'POST', token, body: JSON.stringify(data) }),

    // Admin: Close trade for client
    closeForClient: (token: string, tradeId: string, data?: any) =>
        fetchWithAuth(`/trades/close-for/${tradeId}`, { method: 'POST', token, body: JSON.stringify(data || {}) }),

    // Admin: Get user open trades
    getUserOpen: (token: string, userId: string) => fetchWithAuth(`/trades/open/${userId}`, { token }),

    // Admin: Get user history
    getUserHistory: (token: string, userId: string, filters?: any) => {
        const params = new URLSearchParams()
        if (filters?.status) params.set('status', filters.status)
        return fetchWithAuth(`/trades/history/${userId}?${params}`, { token })
    },
}

// Wallet API
export const walletApi = {
    // Get my balances
    getBalances: (token: string) => fetchWithAuth('/wallet/balance', { token }),

    // Get user balances (admin)
    getUserBalances: (token: string, userId: string) => fetchWithAuth(`/wallet/balance/${userId}`, { token }),

    // Request deposit
    deposit: (token: string, data: { amount: number; currency: string; method?: string }) =>
        fetchWithAuth('/wallet/deposit', { method: 'POST', token, body: JSON.stringify(data) }),

    withdraw: (
        token: string,
        data: {
            amount: number
            currency: string
            method: 'crypto' | 'bank' | 'ewallet'
            wallet_address?: string
            bank_details?: string
        },
    ) => fetchWithAuth('/wallet/withdraw', { method: 'POST', token, body: JSON.stringify(data) }),

    // Get my transactions
    getTransactions: (token: string, filters?: { type?: string; status?: string }) => {
        const params = new URLSearchParams()
        if (filters?.type) params.set('type', filters.type)
        if (filters?.status) params.set('status', filters.status)
        return fetchWithAuth(`/wallet/transactions?${params}`, { token })
    },

    // Get user transactions (admin)
    getUserTransactions: (token: string, userId: string, filters?: any) => {
        const params = new URLSearchParams()
        if (filters?.type) params.set('type', filters.type)
        return fetchWithAuth(`/wallet/transactions/${userId}?${params}`, { token })
    },

    // Admin: Get pending transactions
    getPending: (token: string) => fetchWithAuth('/wallet/pending', { token }),

    // Admin: Process transaction
    process: (token: string, id: string, data: { status: 'approved' | 'rejected'; notes?: string }) =>
        fetchWithAuth(`/wallet/process/${id}`, { method: 'POST', token, body: JSON.stringify(data) }),

    adjustBalance: (
        token: string,
        data: {
            user_id: string
            amount: number
            currency: string
            type: 'deposit' | 'withdrawal' | 'trade_profit' | 'trade_loss' | 'commission'
            notes?: string
        },
    ) => fetchWithAuth('/wallet/adjust', { method: 'POST', token, body: JSON.stringify(data) }),
}

// Affiliates API
export const affiliatesApi = {
    // Get commission rates
    getRates: (token: string) => fetchWithAuth('/affiliates/rates', { token }),

    // Get my referrals
    getMyReferrals: (token: string) => fetchWithAuth('/affiliates/my/referrals', { token }),

    // Get my commissions
    getMyCommissions: (token: string, status?: string) => {
        const params = status ? `?status=${status}` : ''
        return fetchWithAuth(`/affiliates/my/commissions${params}`, { token })
    },

    // Get my stats
    getMyStats: (token: string) => fetchWithAuth('/affiliates/my/stats', { token }),

    // Admin: Get all referrals
    getAllReferrals: (token: string) => fetchWithAuth('/affiliates/referrals', { token }),

    // Admin: Get all commissions
    getAllCommissions: (token: string, filters?: { status?: string; source_type?: string }) => {
        const params = new URLSearchParams()
        if (filters?.status) params.set('status', filters.status)
        if (filters?.source_type) params.set('source_type', filters.source_type)
        return fetchWithAuth(`/affiliates/commissions?${params}`, { token })
    },

    // Admin: Process commission
    process: (token: string, id: string, data: { action: 'approve' | 'reject' }) =>
        fetchWithAuth(`/affiliates/commissions/${id}/process`, { method: 'PATCH', token, body: JSON.stringify(data) }),
}

// Employees CRM API
export const employeesApi = {
    // Register client
    registerClient: (token: string, data: { email: string; password: string; first_name: string; last_name: string; phone?: string }) =>
        fetchWithAuth('/employees/clients', { method: 'POST', token, body: JSON.stringify(data) }),

    // Get managed clients
    getClients: (token: string) => fetchWithAuth('/employees/clients', { token }),

    // Trade on behalf
    tradeOnBehalf: (
        token: string,
        clientId: string,
        data: {
            symbol: string
            type: 'spot' | 'futures'
            side: 'buy' | 'sell'
            amount: number
            leverage?: number
            notes?: string
        },
    ) =>
        fetchWithAuth(`/employees/clients/${clientId}/trade`, { method: 'POST', token, body: JSON.stringify(data) }),

    adjustFunds: (
        token: string,
        clientId: string,
        data: { action: 'add' | 'remove'; amount: number; currency: string; reason: string; notes?: string },
    ) => fetchWithAuth(`/employees/clients/${clientId}/funds`, { method: 'POST', token, body: JSON.stringify(data) }),

    // Get online users
    getOnlineUsers: (token: string, role?: string) => {
        const params = role ? `?role=${role}` : ''
        return fetchWithAuth(`/employees/online-users${params}`, { token })
    },

    // Get online count
    getOnlineCount: (token: string) => fetchWithAuth('/employees/online-count', { token }),

    // Get activity log
    getActivityLog: (token: string, filters?: { clientId?: string; actionType?: string }) => {
        const params = new URLSearchParams()
        if (filters?.clientId) params.set('clientId', filters.clientId)
        if (filters?.actionType) params.set('actionType', filters.actionType)
        return fetchWithAuth(`/employees/activity?${params}`, { token })
    },
}

// WebSocket URL for real-time features
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3001'

export { API_URL }


