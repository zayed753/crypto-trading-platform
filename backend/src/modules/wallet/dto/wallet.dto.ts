import { IsString, IsNumber, IsEnum, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType, PaymentMethod } from '../entities/wallet.entity';

export class DepositDto {
    @ApiProperty({ example: 100 })
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiProperty({ example: 'USD' })
    @IsString()
    currency: string;

    @ApiProperty({ enum: ['crypto', 'bank', 'ewallet'], example: 'crypto' })
    @IsEnum(['crypto', 'bank', 'ewallet'])
    method: PaymentMethod;

    @ApiPropertyOptional({ description: 'Wallet address for crypto deposits' })
    @IsOptional()
    @IsString()
    wallet_address?: string;

    @ApiPropertyOptional({ description: 'Bank details for bank transfers' })
    @IsOptional()
    @IsString()
    bank_details?: string;
}

export class WithdrawDto {
    @ApiProperty({ example: 50 })
    @IsNumber()
    @Min(1)
    amount: number;

    @ApiProperty({ example: 'USD' })
    @IsString()
    currency: string;

    @ApiProperty({ enum: ['crypto', 'bank', 'ewallet'], example: 'bank' })
    @IsEnum(['crypto', 'bank', 'ewallet'])
    method: PaymentMethod;

    @ApiPropertyOptional({ description: 'Destination wallet address' })
    @IsOptional()
    @IsString()
    wallet_address?: string;

    @ApiPropertyOptional({ description: 'Bank account details' })
    @IsOptional()
    @IsString()
    bank_details?: string;
}

export class AdjustBalanceDto {
    @ApiProperty({ description: 'User ID to adjust balance for' })
    @IsString()
    user_id: string;

    @ApiProperty({ example: 100, description: 'Amount (positive to add, negative to deduct)' })
    @IsNumber()
    amount: number;

    @ApiProperty({ example: 'USD' })
    @IsString()
    currency: string;

    @ApiProperty({ enum: ['deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'commission'] })
    @IsEnum(['deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'commission'])
    type: TransactionType;

    @ApiPropertyOptional({ description: 'Notes for the adjustment' })
    @IsOptional()
    @IsString()
    notes?: string;
}

export class ProcessTransactionDto {
    @ApiProperty({ enum: ['approved', 'rejected'] })
    @IsEnum(['approved', 'rejected'])
    status: 'approved' | 'rejected';

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}

export class TransactionFilterDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    user_id?: string;

    @ApiPropertyOptional({ enum: ['deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'commission', 'investment'] })
    @IsOptional()
    @IsEnum(['deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'commission', 'investment'])
    type?: TransactionType;

    @ApiPropertyOptional({ enum: ['pending', 'approved', 'rejected', 'completed'] })
    @IsOptional()
    @IsString()
    status?: string;
}
