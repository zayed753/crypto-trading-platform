import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TradesService } from './trades.service';
import { OpenTradeDto, OpenTradeOnBehalfDto, CloseTradeDto, TradeFilterDto } from './dto/trade.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('trades')
@ApiBearerAuth()
@Controller('trades')
@UseGuards(JwtAuthGuard)
export class TradesController {
    constructor(private readonly tradesService: TradesService) { }

    @Post('open')
    @ApiOperation({ summary: 'Open a new trade' })
    async openTrade(
        @CurrentUser('id') userId: string,
        @Body() dto: OpenTradeDto,
    ) {
        return this.tradesService.openTrade(userId, userId, dto);
    }

    @Post('open-for/:userId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Open trade on behalf of client (CRM)' })
    async openTradeOnBehalf(
        @Param('userId') clientId: string,
        @CurrentUser('id') employeeId: string,
        @Body() dto: OpenTradeDto,
    ) {
        return this.tradesService.openTrade(clientId, employeeId, dto);
    }

    @Post('close/:tradeId')
    @ApiOperation({ summary: 'Close an open trade' })
    async closeTrade(
        @Param('tradeId') tradeId: string,
        @CurrentUser('id') userId: string,
        @Body() dto: CloseTradeDto,
    ) {
        // Verify ownership or admin
        const trade = await this.tradesService.getTradeById(tradeId);
        return this.tradesService.closeTrade(tradeId, userId, dto);
    }

    @Post('close-for/:tradeId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Close trade on behalf of client (CRM)' })
    async closeTradeOnBehalf(
        @Param('tradeId') tradeId: string,
        @CurrentUser('id') employeeId: string,
        @Body() dto: CloseTradeDto,
    ) {
        return this.tradesService.closeTrade(tradeId, employeeId, dto);
    }

    @Get('open')
    @ApiOperation({ summary: 'Get current user open trades with real-time PnL' })
    async getMyOpenTrades(@CurrentUser('id') userId: string) {
        return this.tradesService.getOpenTrades(userId);
    }

    @Get('open/:userId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get user open trades (admin/employee)' })
    async getUserOpenTrades(@Param('userId') userId: string) {
        return this.tradesService.getOpenTrades(userId);
    }

    @Get('history')
    @ApiOperation({ summary: 'Get current user trade history' })
    async getMyTradeHistory(
        @CurrentUser('id') userId: string,
        @Query() filters: TradeFilterDto,
    ) {
        return this.tradesService.getTradeHistory(userId, filters);
    }

    @Get('history/:userId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get user trade history (admin/employee)' })
    async getUserTradeHistory(
        @Param('userId') userId: string,
        @Query() filters: TradeFilterDto,
    ) {
        return this.tradesService.getTradeHistory(userId, filters);
    }

    @Get('all-open')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get all open trades in the system' })
    async getAllOpenTrades() {
        return this.tradesService.getAllOpenTrades();
    }

    @Get(':tradeId')
    @ApiOperation({ summary: 'Get trade by ID' })
    async getTradeById(@Param('tradeId') tradeId: string) {
        return this.tradesService.getTradeById(tradeId);
    }
}
