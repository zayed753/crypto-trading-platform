import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'john@example.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: 'SecurePassword123!' })
    @IsString()
    @MinLength(8)
    password: string;

    @ApiPropertyOptional({ description: '2FA code if enabled' })
    @IsOptional()
    @IsString()
    two_factor_code?: string;
}

export class RefreshTokenDto {
    @ApiProperty()
    @IsString()
    refresh_token: string;
}

export class Verify2FADto {
    @ApiProperty({ description: '6-digit code from authenticator app' })
    @IsString()
    code: string;
}

export class Setup2FAResponseDto {
    @ApiProperty({ description: 'QR code URL to scan with authenticator app' })
    qr_code_url: string;

    @ApiProperty({ description: 'Manual entry secret' })
    secret: string;
}

export class AuthResponseDto {
    @ApiProperty()
    access_token: string;

    @ApiProperty()
    refresh_token: string;

    @ApiProperty()
    user: any;
}
