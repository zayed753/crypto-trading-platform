import { Controller, Get, Post, Body, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AffiliatesService } from './affiliates.service';
import { ProcessCommissionDto } from './dto/affiliate.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('affiliates')
@ApiBearerAuth()
@Controller('affiliates')
@UseGuards(JwtAuthGuard)
export class AffiliatesController {
    constructor(private readonly affiliatesService: AffiliatesService) { }

    @Get('rates')
    @ApiOperation({ summary: 'Get commission rates' })
    getCommissionRates() {
        return this.affiliatesService.getCommissionRates();
    }

    @Get('my/referrals')
    @UseGuards(RolesGuard)
    @Roles(UserRole.AGENT)
    @ApiOperation({ summary: 'Get my referrals (agent)' })
    getMyReferrals(@CurrentUser('id') agentId: string) {
        return this.affiliatesService.getAgentReferrals(agentId);
    }

    @Get('my/commissions')
    @UseGuards(RolesGuard)
    @Roles(UserRole.AGENT)
    @ApiOperation({ summary: 'Get my commissions (agent)' })
    @ApiQuery({ name: 'status', required: false })
    getMyCommissions(
        @CurrentUser('id') agentId: string,
        @Query('status') status?: string,
    ) {
        return this.affiliatesService.getAgentCommissions(agentId, status);
    }

    @Get('my/stats')
    @UseGuards(RolesGuard)
    @Roles(UserRole.AGENT)
    @ApiOperation({ summary: 'Get my stats (agent)' })
    getMyStats(@CurrentUser('id') agentId: string) {
        return this.affiliatesService.getAgentStats(agentId);
    }

    @Get('referrals')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get all referrals (admin)' })
    getAllReferrals() {
        return this.affiliatesService.getAllReferrals();
    }

    @Get('commissions')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Get all commissions (admin)' })
    @ApiQuery({ name: 'status', required: false })
    @ApiQuery({ name: 'source_type', required: false })
    getAllCommissions(
        @Query('status') status?: string,
        @Query('source_type') source_type?: string,
    ) {
        return this.affiliatesService.getAllCommissions({ status, source_type });
    }

    @Patch('commissions/:id/process')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiOperation({ summary: 'Process commission (admin)' })
    processCommission(
        @Param('id') id: string,
        @CurrentUser('id') processedBy: string,
        @Body() dto: ProcessCommissionDto,
    ) {
        return this.affiliatesService.processCommission(id, processedBy, dto);
    }
}
