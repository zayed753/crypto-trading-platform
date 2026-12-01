import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { RegisterDto } from '../users/dto/user.dto';
import { LoginDto } from './dto/auth.dto';
import { UserRole, SafeUser, toSafeUser } from '../users/entities/user.entity';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';

interface JwtPayload {
    sub: string;
    email: string;
    role: UserRole;
}

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) { }

    // Register new client
    async register(dto: RegisterDto): Promise<{ user: SafeUser; access_token: string; refresh_token: string }> {
        const user = await this.usersService.create({
            ...dto,
            role: UserRole.CLIENT,
        });

        const tokens = await this.generateTokens(user);

        return {
            user,
            ...tokens,
        };
    }

    // Login
    async login(dto: LoginDto): Promise<{ user: SafeUser; access_token: string; refresh_token: string }> {
        const user = await this.usersService.findByEmail(dto.email);

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await this.usersService.verifyPassword(user, dto.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Check 2FA if enabled
        if (user.is_2fa_enabled) {
            if (!dto.two_factor_code) {
                throw new BadRequestException({
                    requires_2fa: true,
                    message: '2FA code required',
                });
            }

            const isValid = authenticator.verify({
                token: dto.two_factor_code,
                secret: user.two_factor_secret!,
            });

            if (!isValid) {
                throw new UnauthorizedException('Invalid 2FA code');
            }
        }

        // Update online status
        await this.usersService.setOnlineStatus(user.id, true);

        const tokens = await this.generateTokens(toSafeUser(user));

        return {
            user: toSafeUser(user),
            ...tokens,
        };
    }

    // Logout
    async logout(userId: string): Promise<void> {
        await this.usersService.setOnlineStatus(userId, false);
    }

    // Generate JWT tokens
    private async generateTokens(user: SafeUser): Promise<{ access_token: string; refresh_token: string }> {
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const [access_token, refresh_token] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>('JWT_SECRET'),
                expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
            }),
        ]);

        return { access_token, refresh_token };
    }

    // Refresh tokens
    async refreshTokens(refreshToken: string): Promise<{ access_token: string; refresh_token: string }> {
        try {
            const payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
                secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
            });

            const user = await this.usersService.getSafeUser(payload.sub);
            return this.generateTokens(user);
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    // Setup 2FA
    async setup2FA(userId: string): Promise<{ qr_code_url: string; secret: string }> {
        const user = await this.usersService.findById(userId);
        if (!user) throw new UnauthorizedException('User not found');

        const secret = authenticator.generateSecret();
        const appName = this.configService.get<string>('TWO_FACTOR_APP_NAME') || 'CryptoTradingPlatform';
        const otpAuthUrl = authenticator.keyuri(user.email, appName, secret);

        // Store secret temporarily (not enabled until verified)
        await this.usersService.set2FASecret(userId, secret);

        const qr_code_url = await QRCode.toDataURL(otpAuthUrl);

        return { qr_code_url, secret };
    }

    // Verify and enable 2FA
    async verify2FA(userId: string, code: string): Promise<{ success: boolean }> {
        const user = await this.usersService.findById(userId);
        if (!user || !user.two_factor_secret) {
            throw new BadRequestException('2FA not set up');
        }

        const isValid = authenticator.verify({
            token: code,
            secret: user.two_factor_secret,
        });

        if (!isValid) {
            throw new BadRequestException('Invalid 2FA code');
        }

        await this.usersService.enable2FA(userId);

        return { success: true };
    }

    // Validate user for JWT strategy
    async validateUser(payload: JwtPayload): Promise<SafeUser> {
        const user = await this.usersService.getSafeUser(payload.sub);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }
        return user;
    }
}
