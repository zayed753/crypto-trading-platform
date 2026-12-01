import {
    Injectable,
    Logger,
    BadRequestException,
    NotFoundException,
    ForbiddenException,
    Inject,
} from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { UsersService } from '../users/users.service';
import { WalletService } from '../wallet/wallet.service';
import { TradesService } from '../trades/trades.service';
import { PricesService } from '../prices/prices.service';
import { PresenceService } from '../presence/presence.service';
import { UserRole } from '../users/entities/user.entity';
import { RegisterClientDto, TradeOnBehalfDto, AdjustFundsDto } from './dto/employee.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EmployeesService {
    private readonly logger = new Logger(EmployeesService.name);

    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
        private usersService: UsersService,
        private walletService: WalletService,
        private tradesService: TradesService,
        private pricesService: PricesService,
        private presenceService: PresenceService,
    ) {}

    private normalizeSymbol(symbol: string): string {
        if (symbol.includes('/')) {
            return symbol;
        }
        return `${symbol.toUpperCase()}/USDT`;
    }

    async registerClient(employeeId: string, dto: RegisterClientDto) {
        const user = await this.usersService.create({
            email: dto.email,
            password: dto.password,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone: dto.phone,
            role: UserRole.CLIENT,
        });

        await this.supabase
            .from('users')
            .update({
                managed_by: employeeId,
                assigned_employee_id: employeeId,
                updated_at: new Date().toISOString(),
            })
            .eq('id', user.id);

        await this.logActivity(employeeId, user.id, 'register_client', {
            client_email: dto.email,
            client_name: `${dto.first_name} ${dto.last_name}`,
            notes: dto.notes,
        });

        return user;
    }

    async tradeOnBehalf(employeeId: string, clientId: string, dto: TradeOnBehalfDto) {
        await this.verifyClientAccess(employeeId, clientId);

        const symbol = this.normalizeSymbol(dto.symbol);
        const price = this.pricesService.getPrice(symbol.split('/')[0]);
        if (!price) {
            throw new BadRequestException(`Price not available for ${symbol}`);
        }

        const quantity = dto.amount / price.price;
        if (quantity <= 0) {
            throw new BadRequestException('Trade amount must be greater than zero');
        }

        const trade = await this.tradesService.openTrade(clientId, employeeId, {
            type: dto.type,
            symbol,
            side: dto.side,
            quantity,
            leverage: dto.leverage,
            stop_loss: dto.stop_loss,
            take_profit: dto.take_profit,
        });

        await this.logActivity(employeeId, clientId, 'trade', {
            trade_id: trade.id,
            symbol,
            type: dto.type,
            side: dto.side,
            amount: dto.amount,
            quantity,
            notes: dto.notes,
        });

        return trade;
    }

    async adjustClientFunds(employeeId: string, clientId: string, dto: AdjustFundsDto) {
        await this.verifyClientAccess(employeeId, clientId);

        const signedAmount = dto.action === 'add' ? dto.amount : -dto.amount;

        const result = await this.walletService.adjustBalance(employeeId, {
            user_id: clientId,
            amount: signedAmount,
            currency: dto.currency,
            type: dto.action === 'add' ? 'deposit' : 'withdrawal',
            notes: dto.reason || dto.notes,
        });

        await this.logActivity(employeeId, clientId, 'adjust_funds', {
            action: dto.action,
            amount: dto.amount,
            currency: dto.currency,
            reason: dto.reason,
            notes: dto.notes,
        });

        return { success: true, transaction: result };
    }

    async getManagedClients(employeeId: string, employeeRole: string) {
        let query = this.supabase
            .from('users')
            .select(`
                id,
                email,
                first_name,
                last_name,
                phone,
                role,
                managed_by,
                created_at,
                wallets (
                    currency,
                    balance,
                    locked_balance
                )
            `)
            .eq('role', 'client')
            .order('created_at', { ascending: false });

        if (employeeRole === UserRole.EMPLOYEE) {
            query = query.eq('managed_by', employeeId);
        }

        const { data, error } = await query;
        if (error) {
            this.logger.error(`Failed to get managed clients: ${error.message}`);
            throw new Error(`Failed to get managed clients: ${error.message}`);
        }

        return (data || []).map((client: any) => ({
            ...client,
            wallets: (client.wallets || []).map((w: { currency: string; balance: number; locked_balance: number }) => ({
                currency: w.currency,
                balance: w.balance,
                available_balance: w.balance - w.locked_balance,
            })),
        }));
    }

    async getActivityLog(
        employeeId: string,
        employeeRole: string,
        filters?: { clientId?: string; actionType?: string },
    ) {
        let query = this.supabase
            .from('employee_activities')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100);

        if (employeeRole !== UserRole.SUPER_ADMIN) {
            query = query.eq('employee_id', employeeId);
        }

        if (filters?.clientId) {
            query = query.eq('client_id', filters.clientId);
        }
        if (filters?.actionType) {
            query = query.eq('action_type', filters.actionType);
        }

        const { data, error } = await query;
        if (error) {
            throw new Error(`Failed to get activity log: ${error.message}`);
        }

        return data || [];
    }

    async getOnlineUsers(role?: string) {
        return this.presenceService.getOnlineUsers(role);
    }

    async getOnlineCount() {
        return this.presenceService.getOnlineCount();
    }

    private async verifyClientAccess(employeeId: string, clientId: string) {
        const employee = await this.usersService.findById(employeeId);
        if (!employee) {
            throw new NotFoundException('Employee not found');
        }

        if ([UserRole.SUPER_ADMIN, UserRole.ADMIN].includes(employee.role)) {
            return true;
        }

        const client = await this.usersService.findById(clientId);
        if (!client) {
            throw new NotFoundException('Client not found');
        }

        if (client.managed_by !== employeeId && client.assigned_employee_id !== employeeId) {
            throw new ForbiddenException('You do not have access to this client');
        }

        return true;
    }

    async logActivity(
        employeeId: string,
        clientId: string,
        actionType: string,
        actionDetails: Record<string, unknown>,
        ipAddress?: string,
    ) {
        try {
            await this.supabase.from('employee_activities').insert({
                id: uuidv4(),
                employee_id: employeeId,
                client_id: clientId,
                action_type: actionType,
                action_details: actionDetails,
                ip_address: ipAddress,
                created_at: new Date().toISOString(),
            });
        } catch (error: any) {
            this.logger.error(`Failed to log activity: ${error.message}`);
        }
    }
}
