import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto, SendMessageDto, AdminCreateTicketDto, UpdateTicketDto, AssignTicketDto } from './dto';
import { TicketStatus, SenderType, TicketPriority } from '@prisma/client';

@Injectable()
export class ChatService {
    constructor(private prisma: PrismaService) { }

    // ========== ADMIN OPERATIONS ==========

    async getAllTickets(status?: TicketStatus, priority?: TicketPriority, assignedTo?: string) {
        const where: any = {};
        if (status) where.status = status;
        if (priority) where.priority = priority;
        if (assignedTo) where.assignedTo = assignedTo;

        return this.prisma.supportTicket.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: { select: { fullName: true } },
                    },
                },
            },
            orderBy: [
                { priority: 'desc' },
                { lastMessageAt: 'desc' },
            ],
        });
    }

    async getTicketById(ticketId: string) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: { select: { fullName: true } },
                    },
                },
            },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        return ticket;
    }

    async getTicketMessages(ticketId: string) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        // Mark user messages as read
        await this.prisma.ticketMessage.updateMany({
            where: {
                ticketId,
                senderType: SenderType.USER,
                readAt: null,
            },
            data: { readAt: new Date() },
        });

        // Reset unread count for admin view
        await this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: { unreadCount: 0 },
        });

        return this.prisma.ticketMessage.findMany({
            where: { ticketId },
            orderBy: { createdAt: 'asc' },
        });
    }

    async sendAdminMessage(ticketId: string, adminId: string, dto: SendMessageDto) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        if (ticket.status === TicketStatus.CLOSED) {
            throw new BadRequestException('Cannot send message to a closed ticket');
        }

        // Reopen if resolved
        const newStatus = ticket.status === TicketStatus.RESOLVED ? TicketStatus.OPEN : ticket.status;

        const message = await this.prisma.ticketMessage.create({
            data: {
                ticketId,
                senderId: adminId,
                senderType: SenderType.ADMIN,
                content: dto.content,
            },
        });

        // Update ticket's last message info
        await this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: {
                lastMessage: dto.content.substring(0, 100),
                lastMessageAt: new Date(),
                status: newStatus,
            },
        });

        return message;
    }

    // Admin creates a ticket for a user (proactive support)
    async adminCreateTicket(adminId: string, dto: AdminCreateTicketDto) {
        // Verify user exists
        const user = await this.prisma.user.findUnique({
            where: { id: dto.userId },
        });

        if (!user) {
            throw new NotFoundException(`User ${dto.userId} not found`);
        }

        const ticket = await this.prisma.supportTicket.create({
            data: {
                userId: dto.userId,
                subject: dto.subject,
                status: TicketStatus.OPEN,
                lastMessage: dto.message.substring(0, 100),
                lastMessageAt: new Date(),
                initiatedByAdmin: true,
                assignedTo: adminId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: { select: { fullName: true } },
                    },
                },
            },
        });

        // Create initial message from admin
        await this.prisma.ticketMessage.create({
            data: {
                ticketId: ticket.id,
                senderId: adminId,
                senderType: SenderType.ADMIN,
                content: dto.message,
            },
        });

        return ticket;
    }

    // Update ticket status, priority, category, notes
    async updateTicket(ticketId: string, dto: UpdateTicketDto) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        const updateData: any = {};
        if (dto.status) {
            updateData.status = dto.status;
            if (dto.status === 'CLOSED') {
                updateData.closedAt = new Date();
            }
        }
        if (dto.priority) updateData.priority = dto.priority;
        if (dto.category !== undefined) updateData.category = dto.category;
        if (dto.adminNotes !== undefined) updateData.adminNotes = dto.adminNotes;

        return this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: updateData,
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: { select: { fullName: true } },
                    },
                },
            },
        });
    }

    // Assign ticket to admin
    async assignTicket(ticketId: string, dto: AssignTicketDto) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        return this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: { assignedTo: dto.assignedTo },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        profile: { select: { fullName: true } },
                    },
                },
            },
        });
    }

    async closeTicket(ticketId: string) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        return this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: {
                status: TicketStatus.CLOSED,
                closedAt: new Date(),
            },
        });
    }

    async resolveTicket(ticketId: string) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        return this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: {
                status: TicketStatus.RESOLVED,
            },
        });
    }

    // Get ticket statistics
    async getTicketStats() {
        const [total, open, closed, resolved, urgent] = await Promise.all([
            this.prisma.supportTicket.count(),
            this.prisma.supportTicket.count({ where: { status: TicketStatus.OPEN } }),
            this.prisma.supportTicket.count({ where: { status: TicketStatus.CLOSED } }),
            this.prisma.supportTicket.count({ where: { status: TicketStatus.RESOLVED } }),
            this.prisma.supportTicket.count({ where: { priority: TicketPriority.URGENT, status: TicketStatus.OPEN } }),
        ]);

        return { total, open, closed, resolved, urgent };
    }

    // Get all users for admin to start conversation
    async getAvailableUsers() {
        return this.prisma.user.findMany({
            where: { isAdmin: false },
            select: {
                id: true,
                email: true,
                profile: { select: { fullName: true } },
            },
            orderBy: { email: 'asc' },
        });
    }

    // ========== USER OPERATIONS ==========

    async getUserTickets(userId: string) {
        return this.prisma.supportTicket.findMany({
            where: { userId },
            orderBy: { lastMessageAt: 'desc' },
        });
    }

    async createTicket(userId: string, dto: CreateTicketDto) {
        const ticket = await this.prisma.supportTicket.create({
            data: {
                userId,
                subject: dto.subject,
                status: TicketStatus.OPEN,
                lastMessage: dto.message.substring(0, 100),
                lastMessageAt: new Date(),
            },
        });

        // Create initial message
        await this.prisma.ticketMessage.create({
            data: {
                ticketId: ticket.id,
                senderId: userId,
                senderType: SenderType.USER,
                content: dto.message,
            },
        });

        // Set unread count for admin
        await this.prisma.supportTicket.update({
            where: { id: ticket.id },
            data: { unreadCount: 1 },
        });

        return ticket;
    }

    async sendUserMessage(ticketId: string, userId: string, dto: SendMessageDto) {
        const ticket = await this.prisma.supportTicket.findFirst({
            where: { id: ticketId, userId },
        });

        if (!ticket) {
            throw new NotFoundException(`Ticket ${ticketId} not found`);
        }

        if (ticket.status === TicketStatus.CLOSED) {
            throw new BadRequestException('Cannot send message to a closed ticket');
        }

        // Reopen if resolved
        const newStatus = ticket.status === TicketStatus.RESOLVED ? TicketStatus.OPEN : ticket.status;

        const message = await this.prisma.ticketMessage.create({
            data: {
                ticketId,
                senderId: userId,
                senderType: SenderType.USER,
                content: dto.content,
            },
        });

        // Update ticket's last message info and increment unread count
        await this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: {
                lastMessage: dto.content.substring(0, 100),
                lastMessageAt: new Date(),
                unreadCount: { increment: 1 },
                status: newStatus,
            },
        });

        return message;
    }
}
