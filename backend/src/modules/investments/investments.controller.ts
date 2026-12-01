import { Controller, Get, Post, Body, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InvestmentsService } from './investments.service';
import { CreateInvestmentDto, UpdateInvestmentDto, ProcessInvestmentDto } from './dto/investment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('investments')
@ApiBearerAuth()
@Controller('investments')
@UseGuards(JwtAuthGuard)
export class InvestmentsController {
    constructor(private readonly investmentsService: InvestmentsService) {}

    @Get('plans')
    @ApiOperation({ summary: 'Get available investment plans' })
    @ApiQuery({ name: 'type', required: false, enum: ['investment', 'insurance'] })
    getPlans(@Query('type') type?: 'investment' | 'insurance') {
        return this.investmentsService.getPlans(type);
    }

    @Get('plans/:id')
    @ApiOperation({ summary: 'Get plan by ID' })
    getPlanById(@Param('id') id: string) {
        const plan = this.investmentsService.getPlanById(id);
        if (!plan) {
            return { error: 'Plan not found' };
        }
        return plan;
    }

    @Post()
    @ApiOperation({ summary: 'Create new investment' })
    createInvestment(
        @CurrentUser('id') userId: string,
        @Body() dto: CreateInvestmentDto,
    ) {
        return this.investmentsService.createInvestment(userId, dto);
    }

    @Get('my')
    @ApiOperation({ summary: 'Get my investments' })
    @ApiQuery({ name: 'status', required: false })
    getMyInvestments(
        @CurrentUser('id') userId: string,
        @Query('status') status?: string,
    ) {
        return this.investmentsService.getUserInvestments(userId, status);
    }

    @Get('stats')
    @ApiOperation({ summary: 'Get my investment stats' })
    getMyStats(@CurrentUser('id') userId: string) {
        return this.investmentsService.getStats(userId);
    }

    @Get('all')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get all investments (admin)' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'type', required: false })
    getAllInvestments(
        @Query('status') status?: string,
        @Query('type') type?: string,
    ) {
        return this.investmentsService.getAllInvestments({ status, type });
    }

    @Get('all/stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get platform investment stats (admin)' })
    getAllStats() {
        return this.investmentsService.getStats();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get investment by ID' })
    getInvestmentById(@Param('id') id: string) {
        return this.investmentsService.getInvestmentById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update my investment' })
    updateInvestment(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateInvestmentDto,
    ) {
        return this.investmentsService.updateInvestment(id, userId, dto);
    }

    @Patch(':id/process')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Process investment (admin)' })
    processInvestment(
        @Param('id') id: string,
        @CurrentUser('id') processedBy: string,
        @Body() dto: ProcessInvestmentDto,
    ) {
        return this.investmentsService.processInvestment(id, processedBy, dto);
    }
}
