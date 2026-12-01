import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Injectable } from '@nestjs/common';

interface NotificationPayload {
  type: 'trade' | 'deposit' | 'withdrawal' | 'system' | 'chat';
  title: string;
  message: string;
  data?: Record<string, any>;
}

@WebSocketGateway({
  namespace: '/notifications',
  cors: { origin: '*' },
})
@Injectable()
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, Socket> = new Map();

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token || 
                    client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      client.data.userId = payload.sub;
      client.data.userRole = payload.role;
      
      this.connectedUsers.set(payload.sub, client);
      
      // Join user-specific room
      client.join(`user:${payload.sub}`);
      
      // Join role-based room for announcements
      client.join(`role:${payload.role}`);
      
      console.log(`User ${payload.sub} connected to notifications`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    if (client.data.userId) {
      this.connectedUsers.delete(client.data.userId);
      console.log(`User ${client.data.userId} disconnected from notifications`);
    }
  }

  // Send notification to a specific user
  sendToUser(userId: string, notification: NotificationPayload): void {
    this.server.to(`user:${userId}`).emit('notification', {
      ...notification,
      timestamp: new Date().toISOString(),
    });
  }

  // Send notification to all users with a specific role
  sendToRole(role: string, notification: NotificationPayload): void {
    this.server.to(`role:${role}`).emit('notification', {
      ...notification,
      timestamp: new Date().toISOString(),
    });
  }

  // Send notification to all staff (admin, super_admin, employee)
  sendToStaff(notification: NotificationPayload): void {
    this.sendToRole('super_admin', notification);
    this.sendToRole('admin', notification);
    this.sendToRole('employee', notification);
  }

  // Send notification to all connected users
  broadcast(notification: NotificationPayload): void {
    this.server.emit('notification', {
      ...notification,
      timestamp: new Date().toISOString(),
    });
  }

  // Specific notification helpers
  notifyTradeOpened(userId: string, tradeData: Record<string, any>): void {
    this.sendToUser(userId, {
      type: 'trade',
      title: 'Trade Opened',
      message: `Your ${tradeData.side} trade for ${tradeData.symbol} has been opened`,
      data: tradeData,
    });
  }

  notifyTradeClosed(userId: string, tradeData: Record<string, any>): void {
    const pnlColor = tradeData.pnl >= 0 ? 'profit' : 'loss';
    this.sendToUser(userId, {
      type: 'trade',
      title: 'Trade Closed',
      message: `Your ${tradeData.symbol} trade closed with ${pnlColor}: $${Math.abs(tradeData.pnl).toFixed(2)}`,
      data: tradeData,
    });
  }

  notifyDepositApproved(userId: string, amount: number, currency: string): void {
    this.sendToUser(userId, {
      type: 'deposit',
      title: 'Deposit Approved',
      message: `Your deposit of ${amount} ${currency} has been approved`,
      data: { amount, currency },
    });
  }

  notifyWithdrawalProcessed(userId: string, amount: number, currency: string, status: string): void {
    this.sendToUser(userId, {
      type: 'withdrawal',
      title: `Withdrawal ${status}`,
      message: `Your withdrawal of ${amount} ${currency} has been ${status.toLowerCase()}`,
      data: { amount, currency, status },
    });
  }

  notifyNewDeposit(amount: number, currency: string, clientName: string): void {
    this.sendToStaff({
      type: 'deposit',
      title: 'New Deposit Request',
      message: `${clientName} requested a deposit of ${amount} ${currency}`,
      data: { amount, currency },
    });
  }

  notifyNewWithdrawal(amount: number, currency: string, clientName: string): void {
    this.sendToStaff({
      type: 'withdrawal',
      title: 'New Withdrawal Request',
      message: `${clientName} requested a withdrawal of ${amount} ${currency}`,
      data: { amount, currency },
    });
  }

  // Get online user count
  getOnlineCount(): number {
    return this.connectedUsers.size;
  }

  // Check if user is online
  isUserOnline(userId: string): boolean {
    return this.connectedUsers.has(userId);
  }

  // Get list of online user IDs
  getOnlineUserIds(): string[] {
    return Array.from(this.connectedUsers.keys());
  }
}
