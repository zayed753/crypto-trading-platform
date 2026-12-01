import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { PricesService } from './prices.service';

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        credentials: true,
    },
    namespace: 'prices',
})
export class PricesGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(PricesGateway.name);
    private broadcastInterval: NodeJS.Timeout;

    constructor(private pricesService: PricesService) { }

    afterInit() {
        this.logger.log('Prices WebSocket Gateway initialized');

        // Broadcast prices every 5 seconds
        this.broadcastInterval = setInterval(() => {
            this.broadcastPrices();
        }, 5000);
    }

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
        // Send current prices immediately on connection
        client.emit('prices', this.pricesService.getAllPrices());
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    private broadcastPrices() {
        const prices = this.pricesService.getAllPrices();
        this.server.emit('prices', prices);
    }

    // Clean up on module destroy
    onModuleDestroy() {
        if (this.broadcastInterval) {
            clearInterval(this.broadcastInterval);
        }
    }
}
