// Referral entity
export interface Referral {
    id: string;
    referrer_id: string; // Agent who referred
    referee_id: string;  // User who was referred
    status: 'pending' | 'active' | 'paid';
    created_at: string;
    referrer?: {
        first_name: string;
        last_name: string;
        email: string;
    };
    referee?: {
        first_name: string;
        last_name: string;
        email: string;
    };
}

// Commission entity
export interface Commission {
    id: string;
    agent_id: string;
    referral_id?: string;
    source_type: 'signup' | 'deposit' | 'trade' | 'investment';
    source_id?: string;
    amount: number;
    currency: string;
    status: 'pending' | 'approved' | 'paid' | 'rejected';
    paid_at?: string;
    notes?: string;
    created_at: string;
    agent?: {
        first_name: string;
        last_name: string;
        email: string;
    };
}

// Commission rates
export interface CommissionRate {
    id: string;
    source_type: 'signup' | 'deposit' | 'trade' | 'investment';
    rate_type: 'fixed' | 'percentage';
    rate_value: number; // Either fixed amount or percentage
    min_amount?: number;
    max_amount?: number;
    is_active: boolean;
}

// Default commission rates
export const DEFAULT_COMMISSION_RATES: CommissionRate[] = [
    {
        id: 'signup-bonus',
        source_type: 'signup',
        rate_type: 'fixed',
        rate_value: 10, // $10 per signup
        is_active: true,
    },
    {
        id: 'deposit-commission',
        source_type: 'deposit',
        rate_type: 'percentage',
        rate_value: 2, // 2% of deposit
        min_amount: 100,
        is_active: true,
    },
    {
        id: 'trade-commission',
        source_type: 'trade',
        rate_type: 'percentage',
        rate_value: 0.5, // 0.5% of trade volume
        is_active: true,
    },
    {
        id: 'investment-commission',
        source_type: 'investment',
        rate_type: 'percentage',
        rate_value: 1, // 1% of investment
        is_active: true,
    },
];

// Agent stats
export interface AgentStats {
    totalReferrals: number;
    activeReferrals: number;
    totalEarnings: number;
    pendingEarnings: number;
    paidEarnings: number;
    thisMonthEarnings: number;
}
