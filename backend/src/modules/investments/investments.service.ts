import { Injectable, Inject, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { Investment, InvestmentPlan, DEFAULT_PLANS } from './entities/investment.entity';
import { CreateInvestmentDto, UpdateInvestmentDto, ProcessInvestmentDto } from './dto/investment.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class InvestmentsService {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    ) {}

    // Get available investment plans
    getPlans(type?: 'investment' | 'insurance'): InvestmentPlan[] {
        if (type) {
            return DEFAULT_PLANS.filter(p => p.type === type && p.is_active);
        }
        return DEFAULT_PLANS.filter(p => p.is_active);
    }

    // Get plan by ID
    getPlanById(planId: string): InvestmentPlan | undefined {
        return DEFAULT_PLANS.find(p => p.id === planId);
    }

    // Create new investment
    async createInvestment(userId: string, dto: CreateInvestmentDto): Promise<Investment> {
        const plan = this.getPlanById(dto.plan_id);
        if (!plan) {
            throw new BadRequestException('Invalid plan selected');
        }

        if (dto.amount < plan.min_amount || dto.amount > plan.max_amount) {
            throw new BadRequestException(
                `Amount must be between $${plan.min_amount} and $${plan.max_amount} for this plan`
            );
        }

        // Check user balance
        const { data: wallet } = await this.supabase
            .from('wallets')
            .select('balance')
            .eq('user_id', userId)
            .eq('currency', dto.currency || 'USD')
            .single();

        if (!wallet || wallet.balance < dto.amount) {
            throw new BadRequestException('Insufficient balance');
        }

        // Calculate dates and returns
        const startDate = new Date();
        const durationMonths = plan.duration === '3_months' ? 3 : plan.duration === '6_months' ? 6 : 12;
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + durationMonths);

        const expectedReturn = dto.amount * (1 + (plan.interest_rate / 100) * (durationMonths / 12));

        const investment: Partial<Investment> = {
            id: uuidv4(),
            user_id: userId,
            type: plan.type,
            plan_name: plan.name,
            amount: dto.amount,
            currency: dto.currency || 'USD',
            duration: plan.duration,
            interest_rate: plan.interest_rate,
            expected_return: Math.round(expectedReturn * 100) / 100,
            status: 'pending',
            start_date: startDate.toISOString(),
            end_date: endDate.toISOString(),
            auto_renew: dto.auto_renew || false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        // Deduct from wallet
        await this.supabase
            .from('wallets')
            .update({ balance: wallet.balance - dto.amount })
            .eq('user_id', userId)
            .eq('currency', dto.currency || 'USD');

        // Create investment record
        const { data, error } = await this.supabase
            .from('investments')
            .insert(investment)
            .select()
            .single();

        if (error) {
            // Rollback wallet deduction
            await this.supabase
                .from('wallets')
                .update({ balance: wallet.balance })
                .eq('user_id', userId)
                .eq('currency', dto.currency || 'USD');
            throw new Error(`Failed to create investment: ${error.message}`);
        }

        // Create transaction record
        await this.supabase.from('transactions').insert({
            id: uuidv4(),
            user_id: userId,
            type: 'investment',
            amount: dto.amount,
            currency: dto.currency || 'USD',
            status: 'completed',
            notes: `Investment in ${plan.name}`,
            created_at: new Date().toISOString(),
        });

        return data as Investment;
    }

    // Get user investments
    async getUserInvestments(userId: string, status?: string): Promise<Investment[]> {
        let query = this.supabase
            .from('investments')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (status) {
            query = query.eq('status', status);
        }

        const { data, error } = await query;
        if (error) throw new Error(`Failed to fetch investments: ${error.message}`);
        return data as Investment[];
    }

    // Get all investments (admin)
    async getAllInvestments(filters?: { status?: string; type?: string }): Promise<Investment[]> {
        let query = this.supabase
            .from('investments')
            .select(`
                *,
                user:users(first_name, last_name, email)
            `)
            .order('created_at', { ascending: false });

        if (filters?.status) {
            query = query.eq('status', filters.status);
        }
        if (filters?.type) {
            query = query.eq('type', filters.type);
        }

        const { data, error } = await query;
        if (error) throw new Error(`Failed to fetch investments: ${error.message}`);
        return data as Investment[];
    }

    // Get investment by ID
    async getInvestmentById(id: string): Promise<Investment> {
        const { data, error } = await this.supabase
            .from('investments')
            .select(`
                *,
                user:users(first_name, last_name, email)
            `)
            .eq('id', id)
            .single();

        if (error || !data) throw new NotFoundException('Investment not found');
        return data as Investment;
    }

    // Update investment (user)
    async updateInvestment(id: string, userId: string, dto: UpdateInvestmentDto): Promise<Investment> {
        const investment = await this.getInvestmentById(id);
        
        if (investment.user_id !== userId) {
            throw new ForbiddenException('Not authorized to update this investment');
        }

        if (dto.status === 'cancelled' && investment.status !== 'pending') {
            throw new BadRequestException('Only pending investments can be cancelled');
        }

        const updates: Partial<Investment> = {
            ...dto,
            updated_at: new Date().toISOString(),
        };

        // Handle cancellation refund
        if (dto.status === 'cancelled') {
            const { data: wallet } = await this.supabase
                .from('wallets')
                .select('balance')
                .eq('user_id', userId)
                .eq('currency', investment.currency)
                .single();

            if (wallet) {
                await this.supabase
                    .from('wallets')
                    .update({ balance: wallet.balance + investment.amount })
                    .eq('user_id', userId)
                    .eq('currency', investment.currency);
            }
        }

        const { data, error } = await this.supabase
            .from('investments')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw new Error(`Failed to update investment: ${error.message}`);
        return data as Investment;
    }

    // Process investment (admin)
    async processInvestment(id: string, processedBy: string, dto: ProcessInvestmentDto): Promise<Investment> {
        const investment = await this.getInvestmentById(id);

        let newStatus: Investment['status'];
        switch (dto.action) {
            case 'approve':
                if (investment.status !== 'pending') throw new BadRequestException('Only pending investments can be approved');
                newStatus = 'active';
                break;
            case 'reject':
            case 'cancel':
                newStatus = 'cancelled';
                // Refund
                const { data: wallet } = await this.supabase
                    .from('wallets')
                    .select('balance')
                    .eq('user_id', investment.user_id)
                    .eq('currency', investment.currency)
                    .single();
                if (wallet) {
                    await this.supabase
                        .from('wallets')
                        .update({ balance: wallet.balance + investment.amount })
                        .eq('user_id', investment.user_id)
                        .eq('currency', investment.currency);
                }
                break;
            case 'mature':
                if (investment.status !== 'active') throw new BadRequestException('Only active investments can be matured');
                newStatus = 'matured';
                // Pay out returns
                const { data: userWallet } = await this.supabase
                    .from('wallets')
                    .select('balance')
                    .eq('user_id', investment.user_id)
                    .eq('currency', investment.currency)
                    .single();
                if (userWallet) {
                    await this.supabase
                        .from('wallets')
                        .update({ balance: userWallet.balance + investment.expected_return })
                        .eq('user_id', investment.user_id)
                        .eq('currency', investment.currency);

                    // Create payout transaction
                    await this.supabase.from('transactions').insert({
                        id: uuidv4(),
                        user_id: investment.user_id,
                        type: 'trade_profit',
                        amount: investment.expected_return,
                        currency: investment.currency,
                        status: 'completed',
                        processed_by: processedBy,
                        notes: `Investment matured: ${investment.plan_name}`,
                        created_at: new Date().toISOString(),
                    });
                }
                break;
            default:
                throw new BadRequestException('Invalid action');
        }

        const { data, error } = await this.supabase
            .from('investments')
            .update({
                status: newStatus,
                payout_date: dto.action === 'mature' ? new Date().toISOString() : null,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw new Error(`Failed to process investment: ${error.message}`);
        return data as Investment;
    }

    // Get investment stats
    async getStats(userId?: string): Promise<{
        totalInvested: number;
        activeInvestments: number;
        totalReturns: number;
        pendingPayouts: number;
    }> {
        let query = this.supabase.from('investments').select('*');
        if (userId) {
            query = query.eq('user_id', userId);
        }

        const { data: investments } = await query;
        
        if (!investments) {
            return { totalInvested: 0, activeInvestments: 0, totalReturns: 0, pendingPayouts: 0 };
        }

        const active = investments.filter(i => i.status === 'active');
        const matured = investments.filter(i => i.status === 'matured');

        return {
            totalInvested: active.reduce((sum, i) => sum + i.amount, 0),
            activeInvestments: active.length,
            totalReturns: matured.reduce((sum, i) => sum + (i.expected_return - i.amount), 0),
            pendingPayouts: active.reduce((sum, i) => sum + i.expected_return, 0),
        };
    }
}
