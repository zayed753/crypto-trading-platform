import { Module } from '@nestjs/common';
import { TradesService } from './trades.service';
import { TradesController } from './trades.controller';
import { WalletModule } from '../wallet/wallet.module';
import { PricesModule } from '../prices/prices.module';

@Module({
    imports: [WalletModule, PricesModule],
    providers: [TradesService],
    controllers: [TradesController],
    exports: [TradesService],
})
export class TradesModule { }
