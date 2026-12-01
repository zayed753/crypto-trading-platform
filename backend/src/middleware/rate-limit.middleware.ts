import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
    count: number;
    startTime: number;
}

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
    private readonly windowMs: number;
    private readonly maxRequests: number;
    private readonly store: Map<string, RateLimitRecord> = new Map();

    constructor() {
        // Default: 100 requests per 15 minutes
        this.windowMs = 15 * 60 * 1000; // 15 minutes
        this.maxRequests = 100;

        // Clean up old entries periodically
        setInterval(() => this.cleanup(), this.windowMs);
    }

    use(req: Request, res: Response, next: NextFunction) {
        const key = this.getKey(req);
        const now = Date.now();
        const record = this.store.get(key);

        if (!record || now - record.startTime > this.windowMs) {
            // New window
            this.store.set(key, { count: 1, startTime: now });
            this.setHeaders(res, this.maxRequests - 1, this.windowMs);
            return next();
        }

        if (record.count >= this.maxRequests) {
            const retryAfter = Math.ceil((record.startTime + this.windowMs - now) / 1000);
            res.setHeader('Retry-After', retryAfter);
            throw new HttpException(
                'Too many requests. Please try again later.',
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }

        record.count++;
        this.store.set(key, record);
        this.setHeaders(res, this.maxRequests - record.count, this.windowMs - (now - record.startTime));
        next();
    }

    private getKey(req: Request): string {
        // Use IP address and user ID if authenticated
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        const userId = (req as any).user?.id || 'anonymous';
        return `${ip}:${userId}`;
    }

    private setHeaders(res: Response, remaining: number, resetIn: number) {
        res.setHeader('X-RateLimit-Limit', this.maxRequests);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, remaining));
        res.setHeader('X-RateLimit-Reset', Math.ceil(Date.now() + resetIn));
    }

    private cleanup() {
        const now = Date.now();
        for (const [key, record] of this.store.entries()) {
            if (now - record.startTime > this.windowMs) {
                this.store.delete(key);
            }
        }
    }
}

// Stricter rate limiter for authentication endpoints
@Injectable()
export class AuthRateLimitMiddleware implements NestMiddleware {
    private readonly windowMs = 15 * 60 * 1000; // 15 minutes
    private readonly maxAttempts = 5; // 5 login attempts
    private readonly store: Map<string, RateLimitRecord> = new Map();

    constructor() {
        setInterval(() => this.cleanup(), this.windowMs);
    }

    use(req: Request, res: Response, next: NextFunction) {
        const key = this.getKey(req);
        const now = Date.now();
        const record = this.store.get(key);

        if (!record || now - record.startTime > this.windowMs) {
            this.store.set(key, { count: 1, startTime: now });
            return next();
        }

        if (record.count >= this.maxAttempts) {
            const retryAfter = Math.ceil((record.startTime + this.windowMs - now) / 1000);
            res.setHeader('Retry-After', retryAfter);
            throw new HttpException(
                `Too many authentication attempts. Please try again in ${Math.ceil(retryAfter / 60)} minutes.`,
                HttpStatus.TOO_MANY_REQUESTS,
            );
        }

        record.count++;
        this.store.set(key, record);
        next();
    }

    private getKey(req: Request): string {
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        const email = req.body?.email || 'unknown';
        return `auth:${ip}:${email}`;
    }

    private cleanup() {
        const now = Date.now();
        for (const [key, record] of this.store.entries()) {
            if (now - record.startTime > this.windowMs) {
                this.store.delete(key);
            }
        }
    }
}
