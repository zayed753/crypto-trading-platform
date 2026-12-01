import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { EmployeesService } from './employees.service';
import { RegisterClientDto, TradeOnBehalfDto, AdjustFundsDto } from './dto/employee.dto';

@ApiTags('Employees CRM')
@ApiBearerAuth()
@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmployeesController {
    constructor(private readonly employeesService: EmployeesService) { }

    // Register a new client
    @Post('clients')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Register a new client' })
    async registerClient(@Request() req: any, @Body() dto: RegisterClientDto) {
        return this.employeesService.registerClient(req.user.id, dto);
    }

    // Get managed clients
    @Get('clients')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get clients managed by employee' })
    async getManagedClients(@Request() req: any) {
        return this.employeesService.getManagedClients(req.user.id, req.user.role);
    }

    // Trade on behalf of client
    @Post('clients/:clientId/trade')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Execute trade on behalf of client' })
    async tradeOnBehalf(
        @Request() req: any,
        @Param('clientId') clientId: string,
        @Body() dto: TradeOnBehalfDto,
    ) {
        return this.employeesService.tradeOnBehalf(req.user.id, clientId, dto);
    }

    // Adjust client funds
    @Post('clients/:clientId/funds')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Add or remove client funds' })
    async adjustClientFunds(
        @Request() req: any,
        @Param('clientId') clientId: string,
        @Body() dto: AdjustFundsDto,
    ) {
        return this.employeesService.adjustClientFunds(req.user.id, clientId, dto);
    }

    // Get online users
    @Get('online-users')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get currently online users' })
    async getOnlineUsers(@Query('role') role?: string) {
        return this.employeesService.getOnlineUsers(role);
    }

    // Get online count
    @Get('online-count')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get count of online users' })
    async getOnlineCount() {
        return this.employeesService.getOnlineCount();
    }

    // Get activity log
    @Get('activity')
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get employee activity log' })
    async getActivityLog(
        @Request() req: any,
        @Query('clientId') clientId?: string,
        @Query('actionType') actionType?: string,
    ) {
        return this.employeesService.getActivityLog(req.user.id, req.user.role, {
            clientId,
            actionType,
        });
    }
}
