import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { Wallet, Transaction, SafeWallet, toSafeWallet, SUPPORTED_CURRENCIES } from './entities/wallet.entity';
import { DepositDto, WithdrawDto, AdjustBalanceDto, TransactionFilterDto, ProcessTransactionDto } from './dto/wallet.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class WalletService {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    ) { }

    // Initialize wallets for new user (USD + USDT for trading margin)
    async initializeWallets(userId: string): Promise<void> {
        const wallets = ['USD', 'USDT'].map((currency) => ({
            id: uuidv4(),
            user_id: userId,
            currency,
            balance: 0,
            locked_balance: 0,
            created_at: new Date().toISOString(),
        }));

        const { error } = await this.supabase.from('wallets').insert(wallets);
        if (error) {
            throw new Error(`Failed to initialize wallets: ${error.message}`);
        }
    }

    // Get user's wallets
    async getUserWallets(userId: string): Promise<SafeWallet[]> {
        const { data, error } = await this.supabase
            .from('wallets')
            .select('*')
            .eq('user_id', userId);

        if (error) throw new Error(`Failed to fetch wallets: ${error.message}`);
        return (data as Wallet[]).map(toSafeWallet);
    }

    // Get or create wallet for specific currency
    async getOrCreateWallet(userId: string, currency: string): Promise<Wallet> {
        currency = currency.toUpperCase();

        if (!SUPPORTED_CURRENCIES.includes(currency)) {
            throw new BadRequestException(`Currency ${currency} is not supported`);
        }

        // Try to get existing wallet
        const { data: existing } = await this.supabase
            .from('wallets')
            .select('*')
            .eq('user_id', userId)
            .eq('currency', currency)
            .single();

        if (existing) return existing as Wallet;

        // Create new wallet
        const newWallet = {
            id: uuidv4(),
            user_id: userId,
            currency,
            balance: 0,
            locked_balance: 0,
            created_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
            .from('wallets')
            .insert(newWallet)
            .select()
            .single();

        if (error) throw new Error(`Failed to create wallet: ${error.message}`);
        return data as Wallet;
    }

    // Request deposit
    async requestDeposit(userId: string, dto: DepositDto): Promise<Transaction> {
        const wallet = await this.getOrCreateWallet(userId, dto.currency);

        const transaction: Partial<Transaction> = {
            id: uuidv4(),
            user_id: userId,
            type: 'deposit',
            amount: dto.amount,
            currency: dto.currency.toUpperCase(),
            status: 'pending',
            method: dto.method,
            wallet_address: dto.wallet_address,
            bank_details: dto.bank_details,
            created_at: new Date(),
            updated_at: new Date(),
        };

        const { data, error } = await this.supabase
            .from('transactions')
            .insert(transaction)
            .select()
            .single();

        if (error) throw new Error(`Failed to create deposit: ${error.message}`);
        return data as Transaction;
    }

    // Request withdrawal
    async requestWithdrawal(userId: string, dto: WithdrawDto): Promise<Transaction> {
        const wallet = await this.getOrCreateWallet(userId, dto.currency);

        // Check available balance
        const available = wallet.balance - wallet.locked_balance;
        if (available < dto.amount) {
            throw new BadRequestException(`Insufficient balance. Available: ${available} ${dto.currency}`);
        }

        // Lock the amount
        await this.supabase
            .from('wallets')
            .update({ locked_balance: wallet.locked_balance + dto.amount })
            .eq('id', wallet.id);

        const transaction: Partial<Transaction> = {
            id: uuidv4(),
            user_id: userId,
            type: 'withdrawal',
            amount: dto.amount,
            currency: dto.currency.toUpperCase(),
            status: 'pending',
            method: dto.method,
            wallet_address: dto.wallet_address,
            bank_details: dto.bank_details,
            created_at: new Date(),
            updated_at: new Date(),
        };

        const { data, error } = await this.supabase
            .from('transactions')
            .insert(transaction)
            .select()
            .single();

        if (error) throw new Error(`Failed to create withdrawal: ${error.message}`);
        return data as Transaction;
    }

    // Process transaction (approve/reject) - Employee/Admin only
    async processTransaction(
        transactionId: string,
        processedBy: string,
        dto: ProcessTransactionDto,
    ): Promise<Transaction> {
        const { data: transaction, error: fetchError } = await this.supabase
            .from('transactions')
            .select('*')
            .eq('id', transactionId)
            .single();

        if (fetchError || !transaction) {
            throw new NotFoundException('Transaction not found');
        }

        if (transaction.status !== 'pending') {
            throw new BadRequestException('Transaction already processed');
        }

        const wallet = await this.getOrCreateWallet(transaction.user_id, transaction.currency);

        if (dto.status === 'approved') {
            if (transaction.type === 'deposit') {
                // Add to balance
                await this.supabase
                    .from('wallets')
                    .update({ balance: wallet.balance + transaction.amount })
                    .eq('id', wallet.id);
            } else if (transaction.type === 'withdrawal') {
                // Deduct from balance and unlock
                await this.supabase
                    .from('wallets')
                    .update({
                        balance: wallet.balance - transaction.amount,
                        locked_balance: wallet.locked_balance - transaction.amount,
                    })
                    .eq('id', wallet.id);
            }
        } else if (dto.status === 'rejected' && transaction.type === 'withdrawal') {
            // Unlock the amount for rejected withdrawals
            await this.supabase
                .from('wallets')
                .update({ locked_balance: wallet.locked_balance - transaction.amount })
                .eq('id', wallet.id);
        }

        // Update transaction
        const { data: updated, error: updateError } = await this.supabase
            .from('transactions')
            .update({
                status: dto.status === 'approved' ? 'completed' : 'rejected',
                processed_by: processedBy,
                notes: dto.notes,
                updated_at: new Date().toISOString(),
            })
            .eq('id', transactionId)
            .select()
            .single();

        if (updateError) throw new Error(`Failed to update transaction: ${updateError.message}`);
        return updated as Transaction;
    }

    // Adjust balance (Employee/Admin action)
    async adjustBalance(processedBy: string, dto: AdjustBalanceDto): Promise<Transaction> {
        const wallet = await this.getOrCreateWallet(dto.user_id, dto.currency);

        // Check if deduction is possible
        if (dto.amount < 0 && wallet.balance + dto.amount < 0) {
            throw new BadRequestException('Cannot deduct more than available balance');
        }

        // Update balance
        await this.supabase
            .from('wallets')
            .update({ balance: wallet.balance + dto.amount })
            .eq('id', wallet.id);

        // Create transaction record
        const transaction: Partial<Transaction> = {
            id: uuidv4(),
            user_id: dto.user_id,
            type: dto.type,
            amount: Math.abs(dto.amount),
            currency: dto.currency.toUpperCase(),
            status: 'completed',
            processed_by: processedBy,
            notes: dto.notes,
            created_at: new Date(),
            updated_at: new Date(),
        };

        const { data, error } = await this.supabase
            .from('transactions')
            .insert(transaction)
            .select()
            .single();

        if (error) throw new Error(`Failed to create transaction: ${error.message}`);
        return data as Transaction;
    }

    // Get user transactions
    async getUserTransactions(userId: string, filters?: TransactionFilterDto): Promise<Transaction[]> {
        let query = this.supabase.from('transactions').select('*').eq('user_id', userId);

        if (filters?.type) query = query.eq('type', filters.type);
        if (filters?.status) query = query.eq('status', filters.status);

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch transactions: ${error.message}`);
        return data as Transaction[];
    }

    // Get pending transactions (Admin view)
    async getPendingTransactions(): Promise<Transaction[]> {
        const { data, error } = await this.supabase
            .from('transactions')
            .select(`
                *,
                user:users(email, first_name, last_name)
            `)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch pending transactions: ${error.message}`);
        return data as Transaction[];
    }

    // Internal: Update balance for trades
    async updateBalanceForTrade(
        userId: string,
        currency: string,
        amount: number,
        lock: boolean,
    ): Promise<void> {
        const wallet = await this.getOrCreateWallet(userId, currency);

        if (lock) {
            // Lock amount for opening trade
            if (wallet.balance - wallet.locked_balance < amount) {
                throw new BadRequestException('Insufficient available balance');
            }
            await this.supabase
                .from('wallets')
                .update({ locked_balance: wallet.locked_balance + amount })
                .eq('id', wallet.id);
        }
    }

    // Settle a closed trade: release locked margin and apply PnL to balance
    async settleTrade(
        userId: string,
        currency: string,
        marginUsed: number,
        pnl: number,
    ): Promise<void> {
        const wallet = await this.getOrCreateWallet(userId, currency);

        await this.supabase
            .from('wallets')
            .update({
                balance: wallet.balance + pnl,
                locked_balance: Math.max(0, wallet.locked_balance - marginUsed),
            })
            .eq('id', wallet.id);
    }
}
