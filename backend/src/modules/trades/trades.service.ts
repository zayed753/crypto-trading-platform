import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { Trade, SafeTrade, TradeType, TRADING_PAIRS, MAX_LEVERAGE } from './entities/trade.entity';
import { OpenTradeDto, CloseTradeDto, TradeFilterDto } from './dto/trade.dto';
import { WalletService } from '../wallet/wallet.service';
import { PricesService } from '../prices/prices.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TradesService {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
        private walletService: WalletService,
        private pricesService: PricesService,
    ) { }

    // Get current price for a trading pair
    private getCurrentPrice(symbol: string): number {
        const baseSymbol = symbol.split('/')[0]; // e.g., 'BTC' from 'BTC/USDT'
        const price = this.pricesService.getPrice(baseSymbol);
        if (!price) {
            throw new BadRequestException(`Price not available for ${symbol}`);
        }
        return price.price;
    }

    // Calculate PnL for a trade
    private calculatePnl(trade: Trade, currentPrice: number): number {
        const priceChange = currentPrice - trade.entry_price;
        const direction = trade.side === 'buy' ? 1 : -1;
        return priceChange * trade.quantity * direction * trade.leverage;
    }

    // Open a new trade
    async openTrade(userId: string, openedBy: string, dto: OpenTradeDto): Promise<Trade> {
        // Validate trading pair
        if (!TRADING_PAIRS.includes(dto.symbol)) {
            throw new BadRequestException(`Invalid trading pair. Supported: ${TRADING_PAIRS.join(', ')}`);
        }

        // Validate and set leverage
        const leverage = dto.leverage || 1;
        if (dto.type === 'spot' && leverage !== 1) {
            throw new BadRequestException('Spot trades must have leverage of 1');
        }
        if (leverage > MAX_LEVERAGE[dto.type]) {
            throw new BadRequestException(`Max leverage for ${dto.type} is ${MAX_LEVERAGE[dto.type]}`);
        }

        // Get current price
        const entryPrice = this.getCurrentPrice(dto.symbol);

        // Calculate margin required
        const notionalValue = entryPrice * dto.quantity;
        const marginRequired = notionalValue / leverage;

        // Lock margin from user's USDT wallet
        await this.walletService.updateBalanceForTrade(userId, 'USDT', marginRequired, true);

        // Create trade
        const trade: Partial<Trade> = {
            id: uuidv4(),
            user_id: userId,
            opened_by: openedBy,
            type: dto.type,
            symbol: dto.symbol,
            side: dto.side,
            entry_price: entryPrice,
            quantity: dto.quantity,
            leverage,
            stop_loss: dto.stop_loss,
            take_profit: dto.take_profit,
            status: 'open',
            margin_used: marginRequired,
            created_at: new Date(),
        };

        const { data, error } = await this.supabase
            .from('trades')
            .insert(trade)
            .select()
            .single();

        if (error) {
            // Unlock margin on failure
            await this.walletService.updateBalanceForTrade(userId, 'USDT', -marginRequired, false);
            throw new Error(`Failed to open trade: ${error.message}`);
        }

        return data as Trade;
    }

    // Close a trade
    async closeTrade(
        tradeId: string,
        closedBy: string,
        dto?: CloseTradeDto,
    ): Promise<Trade> {
        const { data: trade, error: fetchError } = await this.supabase
            .from('trades')
            .select('*')
            .eq('id', tradeId)
            .single();

        if (fetchError || !trade) {
            throw new NotFoundException('Trade not found');
        }

        if (trade.status !== 'open') {
            throw new BadRequestException('Trade is already closed');
        }

        // Get exit price
        const exitPrice = dto?.exit_price || this.getCurrentPrice(trade.symbol);

        // Calculate PnL
        const pnl = this.calculatePnl(trade as Trade, exitPrice);

        await this.walletService.settleTrade(trade.user_id, 'USDT', trade.margin_used, pnl);

        // Record profit/loss transaction
        const transactionType = pnl >= 0 ? 'trade_profit' : 'trade_loss';
        if (Math.abs(pnl) > 0.01) {
            await this.supabase.from('transactions').insert({
                id: uuidv4(),
                user_id: trade.user_id,
                type: transactionType,
                amount: Math.abs(pnl),
                currency: 'USDT',
                status: 'completed',
                notes: `Trade ${trade.symbol} ${trade.side} - PnL: ${pnl.toFixed(2)}`,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            });
        }

        // Update trade
        const { data: updated, error: updateError } = await this.supabase
            .from('trades')
            .update({
                status: 'closed',
                exit_price: exitPrice,
                pnl,
                closed_by: closedBy,
                closed_at: new Date().toISOString(),
            })
            .eq('id', tradeId)
            .select()
            .single();

        if (updateError) throw new Error(`Failed to close trade: ${updateError.message}`);
        return updated as Trade;
    }

    // Get user's open trades with real-time PnL
    async getOpenTrades(userId: string): Promise<SafeTrade[]> {
        const { data, error } = await this.supabase
            .from('trades')
            .select('*')
            .eq('user_id', userId)
            .eq('status', 'open')
            .order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch trades: ${error.message}`);

        return (data as Trade[]).map((trade) => {
            const currentPrice = this.getCurrentPrice(trade.symbol);
            const currentPnl = this.calculatePnl(trade, currentPrice);
            return {
                id: trade.id,
                type: trade.type,
                symbol: trade.symbol,
                side: trade.side,
                entry_price: trade.entry_price,
                quantity: trade.quantity,
                leverage: trade.leverage,
                stop_loss: trade.stop_loss,
                take_profit: trade.take_profit,
                status: trade.status,
                margin_used: trade.margin_used,
                current_pnl: currentPnl,
                created_at: trade.created_at,
            };
        });
    }

    // Get trade history
    async getTradeHistory(userId: string, filters?: TradeFilterDto): Promise<Trade[]> {
        let query = this.supabase.from('trades').select('*').eq('user_id', userId);

        if (filters?.type) query = query.eq('type', filters.type);
        if (filters?.status) query = query.eq('status', filters.status);
        if (filters?.symbol) query = query.eq('symbol', filters.symbol);

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch trade history: ${error.message}`);
        return data as Trade[];
    }

    // Get all open trades (admin view)
    async getAllOpenTrades(): Promise<Trade[]> {
        const { data, error } = await this.supabase
            .from('trades')
            .select('*')
            .eq('status', 'open')
            .order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch all trades: ${error.message}`);
        return data as Trade[];
    }

    // Get trade by ID
    async getTradeById(tradeId: string): Promise<Trade> {
        const { data, error } = await this.supabase
            .from('trades')
            .select('*')
            .eq('id', tradeId)
            .single();

        if (error || !data) throw new NotFoundException('Trade not found');
        return data as Trade;
    }
}
