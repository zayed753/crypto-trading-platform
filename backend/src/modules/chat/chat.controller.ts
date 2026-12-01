import { Controller, Get, Post, Body, Param, UseGuards, Patch } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateConversationDto, SendMessageDto, AssignConversationDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('chat')
@ApiBearerAuth()
@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    @Get('conversations')
    @ApiOperation({ summary: 'Get my conversations' })
    async getMyConversations(@CurrentUser('id') userId: string) {
        return this.chatService.getClientConversations(userId);
    }

    @Get('conversations/open')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Get all open conversations (staff)' })
    async getOpenConversations() {
        return this.chatService.getOpenConversations();
    }

    @Post('conversations')
    @ApiOperation({ summary: 'Start new conversation' })
    async createConversation(
        @CurrentUser('id') userId: string,
        @Body() dto: CreateConversationDto,
    ) {
        return this.chatService.getOrCreateConversation(userId, dto);
    }

    @Get('conversations/:id')
    @ApiOperation({ summary: 'Get conversation by ID' })
    async getConversation(@Param('id') id: string) {
        return this.chatService.getConversationById(id);
    }

    @Get('conversations/:id/messages')
    @ApiOperation({ summary: 'Get messages in conversation' })
    async getMessages(@Param('id') id: string) {
        return this.chatService.getMessages(id);
    }

    @Post('conversations/:id/messages')
    @ApiOperation({ summary: 'Send message' })
    async sendMessage(
        @Param('id') id: string,
        @CurrentUser('id') userId: string,
        @CurrentUser('role') userRole: string,
        @Body() dto: SendMessageDto,
    ) {
        return this.chatService.sendMessage(id, userId, userRole, dto);
    }

    @Patch('conversations/:id/assign')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Assign conversation to employee' })
    async assignConversation(
        @Param('id') id: string,
        @Body() dto: AssignConversationDto,
    ) {
        return this.chatService.assignConversation(id, dto.employee_id);
    }

    @Patch('conversations/:id/close')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.EMPLOYEE)
    @ApiOperation({ summary: 'Close conversation' })
    async closeConversation(@Param('id') id: string) {
        return this.chatService.closeConversation(id);
    }

    @Get('unread')
    @ApiOperation({ summary: 'Get unread message count' })
    async getUnreadCount(
        @CurrentUser('id') userId: string,
        @CurrentUser('role') role: string,
    ) {
        const isStaff = ['super_admin', 'admin', 'employee'].includes(role);
        const count = await this.chatService.getUnreadCount(userId, isStaff);
        return { unread: count };
    }
}
