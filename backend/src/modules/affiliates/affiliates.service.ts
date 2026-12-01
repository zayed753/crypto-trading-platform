import { Injectable, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { Referral, Commission, CommissionRate, AgentStats, DEFAULT_COMMISSION_RATES } from './entities/affiliate.entity';
import { CreateCommissionDto, ProcessCommissionDto } from './dto/affiliate.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AffiliatesService {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    ) { }

    // Get commission rates
    getCommissionRates(): CommissionRate[] {
        return DEFAULT_COMMISSION_RATES;
    }

    // Track referral when user signs up with referral code
    async trackReferral(referrerId: string, refereeId: string): Promise<Referral> {
        const referral: Partial<Referral> = {
            id: uuidv4(),
            referrer_id: referrerId,
            referee_id: refereeId,
            status: 'pending',
            created_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
            .from('referrals')
            .insert(referral)
            .select()
            .single();

        if (error) throw new Error(`Failed to track referral: ${error.message}`);

        // Create signup commission
        const signupRate = DEFAULT_COMMISSION_RATES.find(r => r.source_type === 'signup');
        if (signupRate && signupRate.is_active) {
            await this.createCommission({
                agent_id: referrerId,
                referral_id: data.id,
                source_type: 'signup',
                source_id: refereeId,
                amount: signupRate.rate_value,
                currency: 'USD',
            });
        }

        return data as Referral;
    }

    // Get referrals for an agent
    async getAgentReferrals(agentId: string): Promise<Referral[]> {
        const { data, error } = await this.supabase
            .from('referrals')
            .select(`
                *,
                referee:users!referee_id(first_name, last_name, email)
            `)
            .eq('referrer_id', agentId)
            .order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch referrals: ${error.message}`);
        return data as Referral[];
    }

    // Create commission
    async createCommission(dto: CreateCommissionDto): Promise<Commission> {
        const commission: Partial<Commission> = {
            id: uuidv4(),
            agent_id: dto.agent_id,
            referral_id: dto.referral_id,
            source_type: dto.source_type,
            source_id: dto.source_id,
            amount: dto.amount,
            currency: dto.currency || 'USD',
            status: 'pending',
            created_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
            .from('commissions')
            .insert(commission)
            .select()
            .single();

        if (error) throw new Error(`Failed to create commission: ${error.message}`);
        return data as Commission;
    }

    // Calculate and create commission for a transaction
    async calculateCommission(
        agentId: string,
        sourceType: 'deposit' | 'trade' | 'investment',
        amount: number,
        sourceId?: string,
    ): Promise<Commission | null> {
        const rate = DEFAULT_COMMISSION_RATES.find(r => r.source_type === sourceType);
        if (!rate || !rate.is_active) return null;

        if (rate.min_amount && amount < rate.min_amount) return null;

        let commissionAmount: number;
        if (rate.rate_type === 'fixed') {
            commissionAmount = rate.rate_value;
        } else {
            commissionAmount = amount * (rate.rate_value / 100);
        }

        if (rate.max_amount && commissionAmount > rate.max_amount) {
            commissionAmount = rate.max_amount;
        }

        return this.createCommission({
            agent_id: agentId,
            source_type: sourceType,
            source_id: sourceId,
            amount: Math.round(commissionAmount * 100) / 100,
            currency: 'USD',
        });
    }

    // Get commissions for an agent
    async getAgentCommissions(agentId: string, status?: string): Promise<Commission[]> {
        let query = this.supabase
            .from('commissions')
            .select('*')
            .eq('agent_id', agentId)
            .order('created_at', { ascending: false });

        if (status) {
            query = query.eq('status', status);
        }

        const { data, error } = await query;
        if (error) throw new Error(`Failed to fetch commissions: ${error.message}`);
        return data as Commission[];
    }

    // Get all commissions (admin)
    async getAllCommissions(filters?: { status?: string; source_type?: string }): Promise<Commission[]> {
        let query = this.supabase
            .from('commissions')
            .select(`
                *,
                agent:users!agent_id(first_name, last_name, email)
            `)
            .order('created_at', { ascending: false });

        if (filters?.status) {
            query = query.eq('status', filters.status);
        }
        if (filters?.source_type) {
            query = query.eq('source_type', filters.source_type);
        }

        const { data, error } = await query;
        if (error) throw new Error(`Failed to fetch commissions: ${error.message}`);
        return data as Commission[];
    }

    // Process commission (admin)
    async processCommission(id: string, processedBy: string, dto: ProcessCommissionDto): Promise<Commission> {
        const { data: commission } = await this.supabase
            .from('commissions')
            .select('*')
            .eq('id', id)
            .single();

        if (!commission) throw new NotFoundException('Commission not found');

        let newStatus: Commission['status'];
        let paidAt: string | undefined;

        switch (dto.action) {
            case 'approve':
                if (commission.status !== 'pending') throw new BadRequestException('Commission is not pending');
                newStatus = 'approved';
                break;
            case 'reject':
                newStatus = 'rejected';
                break;
            case 'pay':
                if (commission.status !== 'approved') throw new BadRequestException('Commission must be approved first');
                newStatus = 'paid';
                paidAt = new Date().toISOString();

                // Credit agent's wallet
                const { data: wallet } = await this.supabase
                    .from('wallets')
                    .select('balance')
                    .eq('user_id', commission.agent_id)
                    .eq('currency', commission.currency)
                    .single();

                if (wallet) {
                    await this.supabase
                        .from('wallets')
                        .update({ balance: wallet.balance + commission.amount })
                        .eq('user_id', commission.agent_id)
                        .eq('currency', commission.currency);
                }

                // Create transaction record
                await this.supabase.from('transactions').insert({
                    id: uuidv4(),
                    user_id: commission.agent_id,
                    type: 'commission',
                    amount: commission.amount,
                    currency: commission.currency,
                    status: 'completed',
                    processed_by: processedBy,
                    notes: `Commission payout: ${commission.source_type}`,
                    created_at: new Date().toISOString(),
                });
                break;
            default:
                throw new BadRequestException('Invalid action');
        }

        const { data, error } = await this.supabase
            .from('commissions')
            .update({
                status: newStatus,
                paid_at: paidAt,
                notes: dto.notes,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw new Error(`Failed to process commission: ${error.message}`);
        return data as Commission;
    }

    // Get agent stats
    async getAgentStats(agentId: string): Promise<AgentStats> {
        const [referralsResult, commissionsResult] = await Promise.all([
            this.supabase.from('referrals').select('*').eq('referrer_id', agentId),
            this.supabase.from('commissions').select('*').eq('agent_id', agentId),
        ]);

        const referrals = referralsResult.data || [];
        const commissions = commissionsResult.data || [];

        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        return {
            totalReferrals: referrals.length,
            activeReferrals: referrals.filter(r => r.status === 'active').length,
            totalEarnings: commissions.reduce((sum, c) => c.status === 'paid' ? sum + c.amount : sum, 0),
            pendingEarnings: commissions.reduce((sum, c) => ['pending', 'approved'].includes(c.status) ? sum + c.amount : sum, 0),
            paidEarnings: commissions.filter(c => c.status === 'paid').reduce((sum, c) => sum + c.amount, 0),
            thisMonthEarnings: commissions
                .filter(c => c.status === 'paid' && new Date(c.paid_at) >= startOfMonth)
                .reduce((sum, c) => sum + c.amount, 0),
        };
    }

    // Get all referrals (admin)
    async getAllReferrals(): Promise<Referral[]> {
        const { data, error } = await this.supabase
            .from('referrals')
            .select(`
                *,
                referrer:users!referrer_id(first_name, last_name, email),
                referee:users!referee_id(first_name, last_name, email)
            `)
            .order('created_at', { ascending: false });

        if (error) throw new Error(`Failed to fetch referrals: ${error.message}`);
        return data as Referral[];
    }
}
