import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/database.module';
import { v4 as uuidv4 } from 'uuid';

export interface AuditLogEntry {
    id: string;
    user_id?: string;
    action: string;
    resource_type: string;
    resource_id?: string;
    ip_address?: string;
    user_agent?: string;
    request_method: string;
    request_path: string;
    request_body?: any;
    response_status?: number;
    duration_ms?: number;
    created_at: string;
}

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
    constructor(
        @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const response = context.switchToHttp().getResponse();
        const startTime = Date.now();

        // Skip logging for certain endpoints
        const skipPaths = ['/api/prices', '/api/health', '/socket.io'];
        if (skipPaths.some(path => request.path.startsWith(path))) {
            return next.handle();
        }

        return next.handle().pipe(
            tap({
                next: () => this.logActivity(request, response, startTime),
                error: (error) => this.logActivity(request, response, startTime, error),
            }),
        );
    }

    private async logActivity(request: any, response: any, startTime: number, error?: any) {
        try {
            const duration = Date.now() - startTime;
            const userId = request.user?.id;

            // Only log important actions
            const logMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
            if (!logMethods.includes(request.method)) return;

            const entry: AuditLogEntry = {
                id: uuidv4(),
                user_id: userId,
                action: this.getActionFromPath(request.method, request.path),
                resource_type: this.getResourceType(request.path),
                resource_id: this.getResourceId(request.path),
                ip_address: request.ip || request.connection?.remoteAddress,
                user_agent: request.headers['user-agent'],
                request_method: request.method,
                request_path: request.path,
                request_body: this.sanitizeBody(request.body),
                response_status: error ? 500 : response.statusCode,
                duration_ms: duration,
                created_at: new Date().toISOString(),
            };

            await this.supabase.from('audit_logs').insert(entry);
        } catch (e) {
            // Don't fail the request if logging fails
            console.error('Failed to log audit entry:', e);
        }
    }

    private getActionFromPath(method: string, path: string): string {
        const parts = path.split('/').filter(Boolean);
        const resource = parts[1] || 'unknown';

        switch (method) {
            case 'POST': return `create_${resource}`;
            case 'PUT':
            case 'PATCH': return `update_${resource}`;
            case 'DELETE': return `delete_${resource}`;
            default: return `${method.toLowerCase()}_${resource}`;
        }
    }

    private getResourceType(path: string): string {
        const parts = path.split('/').filter(Boolean);
        return parts[1] || 'unknown';
    }

    private getResourceId(path: string): string | undefined {
        const parts = path.split('/').filter(Boolean);
        // Typically the ID is the third segment: /api/users/:id
        return parts[2]?.match(/^[a-f0-9-]{36}$/i) ? parts[2] : undefined;
    }

    private sanitizeBody(body: any): any {
        if (!body) return undefined;

        // Remove sensitive fields
        const sensitiveFields = ['password', 'token', 'secret', 'two_factor_code', 'access_token', 'refresh_token'];
        const sanitized = { ...body };

        for (const field of sensitiveFields) {
            if (sanitized[field]) {
                sanitized[field] = '[REDACTED]';
            }
        }

        return sanitized;
    }
}
