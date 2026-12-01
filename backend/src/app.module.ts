import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { TradesModule } from './modules/trades/trades.module';
import { PricesModule } from './modules/prices/prices.module';
import { ChatModule } from './modules/chat/chat.module';
import { InvestmentsModule } from './modules/investments/investments.module';
import { AffiliatesModule } from './modules/affiliates/affiliates.module';
import { NotificationsModule } from './gateways/notifications.module';
import { PresenceModule } from './modules/presence/presence.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';

@Module({
    imports: [
        // Global config
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: '.env',
        }),
        // Database
        DatabaseModule,
        // Real-time
        NotificationsModule,
        PresenceModule,
        // Feature modules
        AuthModule,
        UsersModule,
        WalletModule,
        TradesModule,
        PricesModule,
        ChatModule,
        InvestmentsModule,
        AffiliatesModule,
        EmployeesModule,
    ],
    controllers: [HealthController],
})
export class AppModule { }

