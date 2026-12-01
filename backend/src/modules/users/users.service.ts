import { Injectable, Inject, NotFoundException, ConflictException, forwardRef } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../database/database.module';
import { User, UserRole, SafeUser, toSafeUser } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto, UserFilterDto } from './dto/user.dto';
import { WalletService } from '../wallet/wallet.service';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UsersService {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
        @Inject(forwardRef(() => WalletService)) private walletService: WalletService,
    ) { }

    // Generate unique referral code
    private generateReferralCode(): string {
        return `REF${uuidv4().slice(0, 8).toUpperCase()}`;
    }

    // Find user by email
    async findByEmail(email: string): Promise<User | null> {
        const { data, error } = await this.supabase
            .from('users')
            .select('*')
            .eq('email', email.toLowerCase())
            .single();

        if (error || !data) return null;
        return data as User;
    }

    // Find user by ID
    async findById(id: string): Promise<User | null> {
        const { data, error } = await this.supabase
            .from('users')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !data) return null;
        return data as User;
    }

    // Get safe user by ID
    async getSafeUser(id: string): Promise<SafeUser> {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException('User not found');
        return toSafeUser(user);
    }

    // Create new user
    async create(dto: CreateUserDto): Promise<SafeUser> {
        // Check if email exists
        const existing = await this.findByEmail(dto.email);
        if (existing) {
            throw new ConflictException('Email already registered');
        }

        // Hash password
        const password_hash = await bcrypt.hash(dto.password, 12);

        // Create user object
        const newUser = {
            id: uuidv4(),
            email: dto.email.toLowerCase(),
            password_hash,
            role: dto.role || UserRole.CLIENT,
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone: dto.phone,
            is_verified: false,
            is_2fa_enabled: false,
            referral_code: this.generateReferralCode(),
            referred_by: dto.referral_code,
            assigned_employee_id: dto.assigned_employee_id,
            is_online: false,
            last_active_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
            .from('users')
            .insert(newUser)
            .select()
            .single();

        if (error) {
            throw new Error(`Failed to create user: ${error.message}`);
        }

        await this.walletService.initializeWallets(data.id);

        return toSafeUser(data as User);
    }

    // Update user
    async update(id: string, dto: UpdateUserDto): Promise<SafeUser> {
        const user = await this.findById(id);
        if (!user) throw new NotFoundException('User not found');

        const updates = {
            ...dto,
            updated_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
            .from('users')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) {
            throw new Error(`Failed to update user: ${error.message}`);
        }

        return toSafeUser(data as User);
    }

    // Get users with filters
    async findAll(filters: UserFilterDto): Promise<SafeUser[]> {
        let query = this.supabase.from('users').select('*');

        if (filters.role) {
            query = query.eq('role', filters.role);
        }

        if (filters.assigned_employee_id) {
            query = query.eq('assigned_employee_id', filters.assigned_employee_id);
        }

        if (filters.is_online !== undefined) {
            query = query.eq('is_online', filters.is_online);
        }

        if (filters.search) {
            query = query.or(
                `first_name.ilike.%${filters.search}%,last_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`,
            );
        }

        const { data, error } = await query.order('created_at', { ascending: false });

        if (error) {
            throw new Error(`Failed to fetch users: ${error.message}`);
        }

        return (data as User[]).map(toSafeUser);
    }

    // Update online status
    async setOnlineStatus(id: string, isOnline: boolean): Promise<void> {
        await this.supabase
            .from('users')
            .update({
                is_online: isOnline,
                last_active_at: new Date().toISOString(),
            })
            .eq('id', id);
    }

    // Get online users count by role
    async getOnlineCount(): Promise<Record<UserRole, number>> {
        const { data, error } = await this.supabase
            .from('users')
            .select('role')
            .eq('is_online', true);

        if (error) {
            throw new Error(`Failed to get online count: ${error.message}`);
        }

        const counts = {
            [UserRole.SUPER_ADMIN]: 0,
            [UserRole.ADMIN]: 0,
            [UserRole.EMPLOYEE]: 0,
            [UserRole.CLIENT]: 0,
            [UserRole.AGENT]: 0,
        };

        data.forEach((u) => {
            counts[u.role as UserRole]++;
        });

        return counts;
    }

    // Verify password
    async verifyPassword(user: User, password: string): Promise<boolean> {
        return bcrypt.compare(password, user.password_hash);
    }

    // Update 2FA secret
    async set2FASecret(id: string, secret: string): Promise<void> {
        await this.supabase
            .from('users')
            .update({
                two_factor_secret: secret,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id);
    }

    // Enable 2FA
    async enable2FA(id: string): Promise<void> {
        await this.supabase
            .from('users')
            .update({
                is_2fa_enabled: true,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id);
    }

    // Verify email
    async verifyEmail(id: string): Promise<void> {
        await this.supabase
            .from('users')
            .update({
                is_verified: true,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id);
    }
}
