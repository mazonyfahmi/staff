import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateTicketDto, SendMessageDto, AdminCreateTicketDto, UpdateTicketDto, AssignTicketDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';
import { TicketStatus, TicketPriority } from '@prisma/client';

@ApiTags('Chat & Support')
@Controller('api')
export class ChatController {
    constructor(private readonly chatService: ChatService) { }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/chat/tickets')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all support tickets (admin)' })
    @ApiQuery({ name: 'status', required: false, enum: TicketStatus })
    @ApiQuery({ name: 'priority', required: false, enum: TicketPriority })
    @ApiQuery({ name: 'assignedTo', required: false, type: String })
    @ApiResponse({ status: 200, description: 'Tickets list' })
    getAllTickets(
        @Query('status') status?: TicketStatus,
        @Query('priority') priority?: TicketPriority,
        @Query('assignedTo') assignedTo?: string,
    ) {
        return this.chatService.getAllTickets(status, priority, assignedTo);
    }

    @Get('admin/chat/tickets/stats')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get ticket statistics (admin)' })
    @ApiResponse({ status: 200, description: 'Ticket stats' })
    getTicketStats() {
        return this.chatService.getTicketStats();
    }

    @Get('admin/chat/users')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get available users for new conversation (admin)' })
    @ApiResponse({ status: 200, description: 'Users list' })
    getAvailableUsers() {
        return this.chatService.getAvailableUsers();
    }

    @Get('admin/chat/tickets/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get ticket details (admin)' })
    @ApiResponse({ status: 200, description: 'Ticket details' })
    getTicket(@Param('id') id: string) {
        return this.chatService.getTicketById(id);
    }

    @Get('admin/chat/tickets/:id/messages')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get ticket messages (admin)' })
    @ApiResponse({ status: 200, description: 'Ticket messages' })
    getTicketMessages(@Param('id') id: string) {
        return this.chatService.getTicketMessages(id);
    }

    @Post('admin/chat/tickets')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create ticket for user (admin can start conversation)' })
    @ApiResponse({ status: 201, description: 'Ticket created' })
    adminCreateTicket(@Request() req: any, @Body() dto: AdminCreateTicketDto) {
        return this.chatService.adminCreateTicket(req.user.id, dto);
    }

    @Post('admin/chat/tickets/:id/messages')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Send message to ticket (admin)' })
    @ApiResponse({ status: 201, description: 'Message sent' })
    sendAdminMessage(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: SendMessageDto,
    ) {
        return this.chatService.sendAdminMessage(id, req.user.id, dto);
    }

    @Patch('admin/chat/tickets/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update ticket (status, priority, category, notes)' })
    @ApiResponse({ status: 200, description: 'Ticket updated' })
    updateTicket(@Param('id') id: string, @Body() dto: UpdateTicketDto) {
        return this.chatService.updateTicket(id, dto);
    }

    @Post('admin/chat/tickets/:id/assign')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Assign ticket to admin' })
    @ApiResponse({ status: 200, description: 'Ticket assigned' })
    assignTicket(@Param('id') id: string, @Body() dto: AssignTicketDto) {
        return this.chatService.assignTicket(id, dto);
    }

    @Post('admin/chat/tickets/:id/close')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Close ticket (admin)' })
    @ApiResponse({ status: 200, description: 'Ticket closed' })
    closeTicket(@Param('id') id: string) {
        return this.chatService.closeTicket(id);
    }

    @Post('admin/chat/tickets/:id/resolve')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Mark ticket as resolved (admin)' })
    @ApiResponse({ status: 200, description: 'Ticket resolved' })
    resolveTicket(@Param('id') id: string) {
        return this.chatService.resolveTicket(id);
    }

    // ========== USER ENDPOINTS ==========

    @Get('chat/tickets')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get user tickets' })
    @ApiResponse({ status: 200, description: 'User tickets list' })
    getUserTickets(@Request() req: any) {
        return this.chatService.getUserTickets(req.user.id);
    }

    @Post('chat/tickets')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create new support ticket' })
    @ApiResponse({ status: 201, description: 'Ticket created' })
    createTicket(@Request() req: any, @Body() dto: CreateTicketDto) {
        return this.chatService.createTicket(req.user.id, dto);
    }

    @Get('chat/tickets/:id/messages')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get ticket messages (user)' })
    @ApiResponse({ status: 200, description: 'Ticket messages' })
    getUserTicketMessages(@Request() req: any, @Param('id') id: string) {
        // TODO: Verify user owns ticket
        return this.chatService.getTicketMessages(id);
    }

    @Post('chat/tickets/:id/messages')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Send message to ticket (user)' })
    @ApiResponse({ status: 201, description: 'Message sent' })
    sendUserMessage(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: SendMessageDto,
    ) {
        return this.chatService.sendUserMessage(id, req.user.id, dto);
    }
}
