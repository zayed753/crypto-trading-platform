// User roles matching the system access levels
export enum UserRole {
    SUPER_ADMIN = 'super_admin',
    ADMIN = 'admin',
    EMPLOYEE = 'employee',
    CLIENT = 'client',
    AGENT = 'agent',
}

// User entity interface
export interface User {
    id: string;
    email: string;
    password_hash: string;
    role: UserRole;
    first_name: string;
    last_name: string;
    phone?: string;
    is_verified: boolean;
    is_2fa_enabled: boolean;
    two_factor_secret?: string;
    referral_code: string;
    referred_by?: string;
    assigned_employee_id?: string; // For clients - which employee manages them
    managed_by?: string; // CRM owner (employee)
    team_leader_id?: string; // For employees - their team leader
    is_online: boolean;
    last_active_at: Date;
    created_at: Date;
    updated_at: Date;
}

// DTO for safe user response (without sensitive data)
export interface SafeUser {
    id: string;
    email: string;
    role: UserRole;
    first_name: string;
    last_name: string;
    phone?: string;
    is_verified: boolean;
    is_2fa_enabled: boolean;
    referral_code: string;
    is_online: boolean;
    last_active_at: Date;
    created_at: Date;
}

// Transform User to SafeUser
export function toSafeUser(user: User): SafeUser {
    return {
        id: user.id,
        email: user.email,
        role: user.role,
        first_name: user.first_name,
        last_name: user.last_name,
        phone: user.phone,
        is_verified: user.is_verified,
        is_2fa_enabled: user.is_2fa_enabled,
        referral_code: user.referral_code,
        is_online: user.is_online,
        last_active_at: user.last_active_at,
        created_at: user.created_at,
    };
}
