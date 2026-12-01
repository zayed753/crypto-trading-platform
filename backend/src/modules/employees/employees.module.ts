import { Module } from '@nestjs/common';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';
import { UsersModule } from '../users/users.module';
import { WalletModule } from '../wallet/wallet.module';
import { TradesModule } from '../trades/trades.module';
import { PricesModule } from '../prices/prices.module';
import { PresenceModule } from '../presence/presence.module';

@Module({
    imports: [UsersModule, WalletModule, TradesModule, PricesModule, PresenceModule],
    controllers: [EmployeesController],
    providers: [EmployeesService],
    exports: [EmployeesService],
})
export class EmployeesModule { }
