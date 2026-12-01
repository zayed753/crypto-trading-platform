// Wallet entity for user balances
export interface Wallet {
    id: string;
    user_id: string;
    currency: string; // 'USD', 'BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP'
    balance: number;
    locked_balance: number; // Amount in open trades
    created_at: Date;
}

// Transaction types
export type TransactionType = 'deposit' | 'withdrawal' | 'trade_profit' | 'trade_loss' | 'commission' | 'investment';
export type TransactionStatus = 'pending' | 'approved' | 'rejected' | 'completed';
export type PaymentMethod = 'crypto' | 'bank' | 'ewallet';

// Transaction entity
export interface Transaction {
    id: string;
    user_id: string;
    type: TransactionType;
    amount: number;
    currency: string;
    status: TransactionStatus;
    method?: PaymentMethod;
    wallet_address?: string; // For crypto deposits/withdrawals
    bank_details?: string; // For bank transactions
    processed_by?: string; // Employee who processed
    notes?: string;
    created_at: Date;
    updated_at: Date;
}

// Safe wallet response
export interface SafeWallet {
    id: string;
    currency: string;
    balance: number;
    locked_balance: number;
    available_balance: number; // balance - locked_balance
}

// Transform to safe wallet
export function toSafeWallet(wallet: Wallet): SafeWallet {
    return {
        id: wallet.id,
        currency: wallet.currency,
        balance: wallet.balance,
        locked_balance: wallet.locked_balance,
        available_balance: wallet.balance - wallet.locked_balance,
    };
}

// Supported currencies
export const SUPPORTED_CURRENCIES = ['USD', 'BTC', 'ETH', 'USDT', 'BNB', 'SOL', 'XRP'];
