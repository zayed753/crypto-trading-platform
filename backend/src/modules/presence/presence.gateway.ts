import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    ConnectedSocket,
    MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PresenceService } from './presence.service';

interface AuthenticatedSocket extends Socket {
    userId?: string;
    userRole?: string;
}

@WebSocketGateway({
    namespace: '/presence',
    cors: {
        origin: '*',
        credentials: true,
    },
})
export class PresenceGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(PresenceGateway.name);

    constructor(
        private jwtService: JwtService,
        private presenceService: PresenceService,
    ) { }

    async handleConnection(socket: AuthenticatedSocket) {
        try {
            const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

            if (!token) {
                socket.disconnect();
                return;
            }

            const payload = this.jwtService.verify(token);
            socket.userId = payload.sub;
            socket.userRole = payload.role;

            // Mark user as online
            if (socket.userId) {
                await this.presenceService.setUserOnline(socket.userId, socket.id);
            }

            // Join role-based room
            socket.join(`role:${payload.role}`);
            socket.join(`user:${payload.sub}`);

            // Notify admins about new connection
            if (socket.userRole && ['client', 'agent'].includes(socket.userRole)) {
                this.broadcastToAdmins('user_online', {
                    userId: payload.sub,
                    role: payload.role,
                    socketId: socket.id,
                });
            }

            this.logger.log(`User ${socket.userId} connected to presence`);
        } catch (error: any) {
            this.logger.error(`Connection failed: ${error.message}`);
            socket.disconnect();
        }
    }

    async handleDisconnect(socket: AuthenticatedSocket) {
        if (socket.userId) {
            await this.presenceService.setUserOffline(socket.id);

            // Notify admins about disconnection
            if (socket.userRole && ['client', 'agent'].includes(socket.userRole)) {
                this.broadcastToAdmins('user_offline', {
                    userId: socket.userId,
                    role: socket.userRole,
                });
            }

            this.logger.log(`User ${socket.userId} disconnected from presence`);
        }
    }

    @SubscribeMessage('page_change')
    async handlePageChange(
        @ConnectedSocket() socket: AuthenticatedSocket,
        @MessageBody() data: { page: string },
    ) {
        if (socket.userId) {
            await this.presenceService.updateUserActivity(socket.userId, data.page);

            // Notify admins about page change
            if (socket.userRole && ['client', 'agent'].includes(socket.userRole)) {
                this.broadcastToAdmins('user_activity', {
                    userId: socket.userId,
                    page: data.page,
                });
            }
        }
    }

    @SubscribeMessage('heartbeat')
    async handleHeartbeat(@ConnectedSocket() socket: AuthenticatedSocket) {
        if (socket.userId) {
            await this.presenceService.updateUserActivity(socket.userId, null);
        }
        return { status: 'ok' };
    }

    @SubscribeMessage('get_online_users')
    async handleGetOnlineUsers(@ConnectedSocket() socket: AuthenticatedSocket) {
        // Only admins/employees can get online users list
        if (!socket.userRole || !['super_admin', 'admin', 'employee'].includes(socket.userRole)) {
            return { error: 'Unauthorized' };
        }

        const onlineUsers = await this.presenceService.getOnlineUsers();
        return { users: onlineUsers };
    }

    @SubscribeMessage('get_online_count')
    async handleGetOnlineCount(@ConnectedSocket() socket: AuthenticatedSocket) {
        const count = await this.presenceService.getOnlineCount();
        return count;
    }

    private broadcastToAdmins(event: string, data: any) {
        this.server.to('role:super_admin').to('role:admin').to('role:employee').emit(event, data);
    }

    sendToUser(userId: string, event: string, data: any) {
        this.server.to(`user:${userId}`).emit(event, data);
    }
}
