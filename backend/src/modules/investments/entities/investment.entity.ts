// Investment entity
export interface Investment {
    id: string;
    user_id: string;
    type: 'investment' | 'insurance';
    plan_name: string;
    amount: number;
    currency: string;
    duration: '3_months' | '6_months' | '1_year';
    interest_rate: number; // Annual percentage
    expected_return: number;
    status: 'active' | 'matured' | 'cancelled' | 'pending';
    start_date: string;
    end_date: string;
    payout_date?: string;
    auto_renew: boolean;
    created_at: string;
    updated_at: string;
    user?: {
        first_name: string;
        last_name: string;
        email: string;
    };
}

// Investment plan templates
export interface InvestmentPlan {
    id: string;
    name: string;
    type: 'investment' | 'insurance';
    description: string;
    min_amount: number;
    max_amount: number;
    duration: '3_months' | '6_months' | '1_year';
    interest_rate: number;
    is_active: boolean;
}

// Default investment plans
export const DEFAULT_PLANS: InvestmentPlan[] = [
    {
        id: 'starter',
        name: 'Starter Plan',
        type: 'investment',
        description: 'Perfect for beginners. Low risk, steady returns.',
        min_amount: 100,
        max_amount: 5000,
        duration: '3_months',
        interest_rate: 8,
        is_active: true,
    },
    {
        id: 'growth',
        name: 'Growth Plan',
        type: 'investment',
        description: 'Balanced risk and reward for growing portfolios.',
        min_amount: 1000,
        max_amount: 25000,
        duration: '6_months',
        interest_rate: 15,
        is_active: true,
    },
    {
        id: 'premium',
        name: 'Premium Plan',
        type: 'investment',
        description: 'Maximum returns for serious investors.',
        min_amount: 5000,
        max_amount: 100000,
        duration: '1_year',
        interest_rate: 25,
        is_active: true,
    },
    {
        id: 'capital-protection',
        name: 'Capital Protection',
        type: 'insurance',
        description: 'Protect your trading capital from losses.',
        min_amount: 500,
        max_amount: 50000,
        duration: '6_months',
        interest_rate: 5,
        is_active: true,
    },
    {
        id: 'wealth-shield',
        name: 'Wealth Shield',
        type: 'insurance',
        description: 'Comprehensive coverage for your entire portfolio.',
        min_amount: 2500,
        max_amount: 250000,
        duration: '1_year',
        interest_rate: 8,
        is_active: true,
    },
];
