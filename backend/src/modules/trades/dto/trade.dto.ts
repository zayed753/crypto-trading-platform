import { IsString, IsNumber, IsEnum, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TradeType, TradeSide, TradeStatus, TRADING_PAIRS } from '../entities/trade.entity';

export class OpenTradeDto {
    @ApiProperty({ enum: ['spot', 'futures'], example: 'spot' })
    @IsEnum(['spot', 'futures'])
    type: TradeType;

    @ApiProperty({ example: 'BTC/USDT', description: 'Trading pair' })
    @IsString()
    symbol: string;

    @ApiProperty({ enum: ['buy', 'sell'], example: 'buy' })
    @IsEnum(['buy', 'sell'])
    side: TradeSide;

    @ApiProperty({ example: 0.1, description: 'Quantity to trade' })
    @IsNumber()
    @Min(0.0001)
    quantity: number;

    @ApiPropertyOptional({ example: 10, description: 'Leverage (1-100 for futures, 1 for spot)' })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(100)
    leverage?: number;

    @ApiPropertyOptional({ example: 40000, description: 'Stop loss price' })
    @IsOptional()
    @IsNumber()
    stop_loss?: number;

    @ApiPropertyOptional({ example: 50000, description: 'Take profit price' })
    @IsOptional()
    @IsNumber()
    take_profit?: number;
}

export class OpenTradeOnBehalfDto extends OpenTradeDto {
    @ApiProperty({ description: 'User ID to open trade for' })
    @IsString()
    user_id: string;
}

export class CloseTradeDto {
    @ApiPropertyOptional({ description: 'Exit price (uses current market price if not provided)' })
    @IsOptional()
    @IsNumber()
    exit_price?: number;
}

export class TradeFilterDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    user_id?: string;

    @ApiPropertyOptional({ enum: ['spot', 'futures'] })
    @IsOptional()
    @IsEnum(['spot', 'futures'])
    type?: TradeType;

    @ApiPropertyOptional({ enum: ['open', 'closed', 'liquidated'] })
    @IsOptional()
    @IsEnum(['open', 'closed', 'liquidated'])
    status?: TradeStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    symbol?: string;
}
