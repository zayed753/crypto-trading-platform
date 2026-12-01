import { IsString, IsNumber, IsEnum, IsOptional, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReferralDto {
    @ApiProperty({ description: 'The referral code used' })
    @IsString()
    referral_code: string;
}

export class CreateCommissionDto {
    @ApiProperty({ description: 'Agent ID' })
    @IsUUID()
    agent_id: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    referral_id?: string;

    @ApiProperty({ enum: ['signup', 'deposit', 'trade', 'investment'] })
    @IsEnum(['signup', 'deposit', 'trade', 'investment'])
    source_type: 'signup' | 'deposit' | 'trade' | 'investment';

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    source_id?: string;

    @ApiProperty()
    @IsNumber()
    amount: number;

    @ApiPropertyOptional({ default: 'USD' })
    @IsOptional()
    @IsString()
    currency?: string;
}

export class ProcessCommissionDto {
    @ApiProperty({ enum: ['approve', 'reject', 'pay'] })
    @IsEnum(['approve', 'reject', 'pay'])
    action: 'approve' | 'reject' | 'pay';

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}

export class UpdateCommissionRateDto {
    @ApiPropertyOptional({ enum: ['fixed', 'percentage'] })
    @IsOptional()
    @IsEnum(['fixed', 'percentage'])
    rate_type?: 'fixed' | 'percentage';

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    rate_value?: number;

    @ApiPropertyOptional()
    @IsOptional()
    is_active?: boolean;
}
