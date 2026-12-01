import { IsEmail, IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../entities/user.entity';

export class RegisterDto {
    @ApiProperty({ example: 'john@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'SecurePassword123!' })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiProperty({ example: 'John' })
    @IsString()
    first_name: string;

    @ApiProperty({ example: 'Doe' })
    @IsString()
    last_name: string;

    @ApiPropertyOptional({ example: '+1234567890' })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional({ example: 'REF123ABC' })
    @IsOptional()
    @IsString()
    referral_code?: string;
}

export class CreateUserDto extends RegisterDto {
    @ApiProperty({ enum: UserRole, example: UserRole.CLIENT })
    @IsEnum(UserRole)
    role: UserRole;

    @ApiPropertyOptional({ description: 'Employee ID to assign this client to' })
    @IsOptional()
    @IsString()
    assigned_employee_id?: string;
}

export class UpdateUserDto {
    @ApiPropertyOptional({ example: 'John' })
    @IsOptional()
    @IsString()
    first_name?: string;

    @ApiPropertyOptional({ example: 'Doe' })
    @IsOptional()
    @IsString()
    last_name?: string;

    @ApiPropertyOptional({ example: '+1234567890' })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional({ enum: UserRole })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    assigned_employee_id?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    team_leader_id?: string;
}

export class UserFilterDto {
    @ApiPropertyOptional({ enum: UserRole })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    assigned_employee_id?: string;

    @ApiPropertyOptional()
    @IsOptional()
    is_online?: boolean;
}
