import { IsString, IsNumber, IsEnum, IsOptional, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateInvestmentDto {
    @ApiProperty({ enum: ['investment', 'insurance'] })
    @IsEnum(['investment', 'insurance'])
    type: 'investment' | 'insurance';

    @ApiProperty({ description: 'Plan ID to invest in', example: 'starter' })
    @IsString()
    plan_id: string;

    @ApiProperty({ description: 'Investment amount', example: 1000 })
    @IsNumber()
    @Min(100)
    amount: number;

    @ApiPropertyOptional({ default: 'USD' })
    @IsOptional()
    @IsString()
    currency?: string;

    @ApiPropertyOptional({ default: false })
    @IsOptional()
    @IsBoolean()
    auto_renew?: boolean;
}

export class UpdateInvestmentDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    auto_renew?: boolean;

    @ApiPropertyOptional({ enum: ['active', 'cancelled'] })
    @IsOptional()
    @IsEnum(['active', 'cancelled'])
    status?: 'active' | 'cancelled';
}

export class ProcessInvestmentDto {
    @ApiProperty({ enum: ['approve', 'reject', 'mature', 'cancel'] })
    @IsEnum(['approve', 'reject', 'mature', 'cancel'])
    action: 'approve' | 'reject' | 'mature' | 'cancel';

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    notes?: string;
}
