import { IsString, IsOptional, IsNumber, IsEnum, IsUUID, IsEmail, MinLength } from 'class-validator';

export class RegisterClientDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8)
    password: string;

    @IsString()
    first_name: string;

    @IsString()
    last_name: string;

    @IsOptional()
    @IsString()
    phone?: string;

    @IsOptional()
    @IsString()
    notes?: string;
}

export class TradeOnBehalfDto {
    @IsString()
    symbol: string;

    @IsEnum(['spot', 'futures'])
    type: 'spot' | 'futures';

    @IsEnum(['buy', 'sell'])
    side: 'buy' | 'sell';

    @IsNumber()
    amount: number;

    @IsOptional()
    @IsNumber()
    leverage?: number;

    @IsOptional()
    @IsNumber()
    stop_loss?: number;

    @IsOptional()
    @IsNumber()
    take_profit?: number;

    @IsOptional()
    @IsString()
    notes?: string;
}

export class AdjustFundsDto {
    @IsEnum(['add', 'remove'])
    action: 'add' | 'remove';

    @IsNumber()
    amount: number;

    @IsString()
    currency: string;

    @IsString()
    reason: string;

    @IsOptional()
    @IsString()
    notes?: string;
}

export class LogActivityDto {
    @IsUUID()
    client_id: string;

    @IsEnum(['register_client', 'trade', 'adjust_funds', 'chat', 'call', 'email', 'note'])
    action_type: string;

    @IsOptional()
    action_details?: any;
}
