// Trade types
export type TradeType = 'spot' | 'futures';
export type TradeSide = 'buy' | 'sell';
export type TradeStatus = 'open' | 'closed' | 'liquidated';

// Trade entity
export interface Trade {
    id: string;
    user_id: string;
    opened_by: string; // User ID or Employee ID who opened the trade
    type: TradeType;
    symbol: string; // e.g., 'BTC/USDT'
    side: TradeSide;
    entry_price: number;
    exit_price?: number;
    quantity: number;
    leverage: number; // 1 for spot, up to 100 for futures
    stop_loss?: number;
    take_profit?: number;
    status: TradeStatus;
    pnl?: number; // Profit/Loss
    margin_used: number; // Amount locked for the trade
    closed_by?: string;
    closed_at?: Date;
    created_at: Date;
}

// Safe trade response
export interface SafeTrade {
    id: string;
    type: TradeType;
    symbol: string;
    side: TradeSide;
    entry_price: number;
    exit_price?: number;
    quantity: number;
    leverage: number;
    stop_loss?: number;
    take_profit?: number;
    status: TradeStatus;
    pnl?: number;
    margin_used: number;
    current_pnl?: number; // Real-time PnL
    created_at: Date;
    closed_at?: Date;
}

// Supported trading pairs
export const TRADING_PAIRS = [
    'BTC/USDT',
    'ETH/USDT',
    'BNB/USDT',
    'SOL/USDT',
    'XRP/USDT',
    'DOGE/USDT',
];

// Max leverage by trade type
export const MAX_LEVERAGE = {
    spot: 1,
    futures: 100,
};
