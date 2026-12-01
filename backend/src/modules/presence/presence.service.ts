import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface OnlineUser {
    user_id: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    is_online: boolean;
    last_activity: string;
    current_page: string;
}

interface PresenceUpdate {
    userId: string;
    isOnline: boolean;
    currentPage?: string;
    socketId?: string;
}

@Injectable()
export class PresenceService {
    private readonly logger = new Logger(PresenceService.name);
    private supabase: SupabaseClient;
    private activeConnections: Map<string, { socketId: string; userId: string; lastActivity: Date }> = new Map();

    constructor(private configService: ConfigService) {
        this.supabase = createClient(
            this.configService.get<string>('SUPABASE_URL') || '',
            this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '',
        );
    }

    async updatePresence(update: PresenceUpdate): Promise<void> {
        try {
            const { userId, isOnline, currentPage, socketId } = update;

            if (isOnline && socketId) {
                this.activeConnections.set(socketId, {
                    socketId,
                    userId,
                    lastActivity: new Date(),
                });
            } else if (socketId) {
                this.activeConnections.delete(socketId);
            }

            await this.supabase
                .from('user_presence')
                .upsert({
                    user_id: userId,
                    is_online: isOnline,
                    last_activity: new Date().toISOString(),
                    current_page: currentPage || null,
                    socket_id: socketId || null,
                    updated_at: new Date().toISOString(),
                }, { onConflict: 'user_id' });

        } catch (error: any) {
            this.logger.error(`Failed to update presence: ${error.message}`);
        }
    }

    async setUserOnline(userId: string, socketId: string, currentPage?: string): Promise<void> {
        await this.updatePresence({
            userId,
            isOnline: true,
            socketId,
            currentPage,
        });
    }

    async setUserOffline(socketId: string): Promise<void> {
        const connection = this.activeConnections.get(socketId);
        if (connection) {
            await this.updatePresence({
                userId: connection.userId,
                isOnline: false,
                socketId,
            });
            this.activeConnections.delete(socketId);
        }
    }

    async updateUserActivity(userId: string, currentPage?: string | null): Promise<void> {
        try {
            await this.supabase
                .from('user_presence')
                .update({
                    current_page: currentPage || null,
                    last_activity: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                })
                .eq('user_id', userId);
        } catch (error: any) {
            this.logger.error(`Failed to update activity: ${error.message}`);
        }
    }

    async getOnlineUsers(role?: string): Promise<OnlineUser[]> {
        try {
            const query = this.supabase
                .from('user_presence')
                .select(`
                    user_id,
                    is_online,
                    last_activity,
                    current_page
                `)
                .eq('is_online', true);

            const { data, error } = await query;

            if (error) throw error;

            if (!data || data.length === 0) return [];

            // Fetch user details separately
            const userIds = data.map(row => row.user_id);
            const { data: users, error: usersError } = await this.supabase
                .from('users')
                .select('id, email, first_name, last_name, role')
                .in('id', userIds);

            if (usersError) throw usersError;

            const userMap = new Map((users || []).map(u => [u.id, u]));

            const onlineUsers = data
                .filter(row => userMap.has(row.user_id))
                .map(row => {
                    const user = userMap.get(row.user_id)!;
                    return {
                        user_id: row.user_id,
                        email: user.email,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        role: user.role,
                        is_online: row.is_online,
                        last_activity: row.last_activity,
                        current_page: row.current_page || 'Unknown',
                    };
                });

            if (role) {
                return onlineUsers.filter(user => user.role === role);
            }

            return onlineUsers;
        } catch (error: any) {
            this.logger.error(`Failed to get online users: ${error.message}`);
            return [];
        }
    }

    async getOnlineClients(): Promise<OnlineUser[]> {
        return this.getOnlineUsers('client');
    }

    async getOnlineEmployees(): Promise<OnlineUser[]> {
        const employees = await this.getOnlineUsers('employee');
        const admins = await this.getOnlineUsers('admin');
        const superAdmins = await this.getOnlineUsers('super_admin');
        return [...employees, ...admins, ...superAdmins];
    }

    async getOnlineCount(): Promise<{ clients: number; employees: number; total: number }> {
        const clients = await this.getOnlineClients();
        const employees = await this.getOnlineEmployees();
        return {
            clients: clients.length,
            employees: employees.length,
            total: clients.length + employees.length,
        };
    }

    async cleanupStalePresence(staleDurationMinutes: number = 15): Promise<void> {
        try {
            const staleTime = new Date(Date.now() - staleDurationMinutes * 60 * 1000).toISOString();

            await this.supabase
                .from('user_presence')
                .update({ is_online: false })
                .eq('is_online', true)
                .lt('last_activity', staleTime);
        } catch (error: any) {
            this.logger.error(`Failed to cleanup stale presence: ${error.message}`);
        }
    }
}
