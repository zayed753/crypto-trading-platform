import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { DepositDto, WithdrawDto, AdjustBalanceDto, ProcessTransactionDto, TransactionFilterDto } from './dto/wallet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('wallet')
@ApiBearerAuth()
@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
    constructor(private readonly walletService: WalletService) { }

    @Get('balance')
    @ApiOperation({ summary: 'Get current user wallets and balances' })
    async getMyWallets(@CurrentUser('id') userId: string) {
        return this.walletService.getUserWallets(userId);
    }

    @Get('balance/:userId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get user wallets (admin/employee)' })
    async getUserWallets(@Param('userId') userId: string) {
        return this.walletService.getUserWallets(userId);
    }

    @Post('deposit')
    @ApiOperation({ summary: 'Request a deposit' })
    async requestDeposit(
        @CurrentUser('id') userId: string,
        @Body() dto: DepositDto,
    ) {
        return this.walletService.requestDeposit(userId, dto);
    }

    @Post('withdraw')
    @ApiOperation({ summary: 'Request a withdrawal' })
    async requestWithdrawal(
        @CurrentUser('id') userId: string,
        @Body() dto: WithdrawDto,
    ) {
        return this.walletService.requestWithdrawal(userId, dto);
    }

    @Get('transactions')
    @ApiOperation({ summary: 'Get current user transactions' })
    async getMyTransactions(
        @CurrentUser('id') userId: string,
        @Query() filters: TransactionFilterDto,
    ) {
        return this.walletService.getUserTransactions(userId, filters);
    }

    @Get('transactions/:userId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get user transactions (admin/employee)' })
    async getUserTransactions(
        @Param('userId') userId: string,
        @Query() filters: TransactionFilterDto,
    ) {
        return this.walletService.getUserTransactions(userId, filters);
    }

    @Get('pending')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get all pending transactions' })
    async getPendingTransactions() {
        return this.walletService.getPendingTransactions();
    }

    @Post('process/:transactionId')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Approve or reject a transaction' })
    async processTransaction(
        @Param('transactionId') transactionId: string,
        @CurrentUser('id') processedBy: string,
        @Body() dto: ProcessTransactionDto,
    ) {
        return this.walletService.processTransaction(transactionId, processedBy, dto);
    }

    @Post('adjust')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Adjust user balance (add/deduct funds)' })
    async adjustBalance(
        @CurrentUser('id') processedBy: string,
        @Body() dto: AdjustBalanceDto,
    ) {
        return this.walletService.adjustBalance(processedBy, dto);
    }
}
