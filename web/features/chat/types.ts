export type TicketStatus = "OPEN" | "CLOSED" | "RESOLVED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface Ticket {
    id: string;
    subject: string;
    status: TicketStatus;
    priority: TicketPriority;
    category?: string;
    userId: string;
    user?: {
        id: string;
        email: string;
        profile?: {
            fullName?: string;
        };
    };
    assignedTo?: string;
    adminNotes?: string;
    initiatedByAdmin?: boolean;
    lastMessage?: string;
    lastMessageAt: string;
    unreadCount: number;
    createdAt: string;
    updatedAt: string;
    closedAt?: string;
}

export interface Message {
    id: string;
    ticketId: string;
    senderId: string;
    senderType: "USER" | "ADMIN";
    content: string;
    createdAt: string;
    readAt?: string;
}

export interface CreateMessageDto {
    content: string;
}

export interface AdminCreateTicketDto {
    userId: string;
    subject: string;
    message: string;
}

export interface UpdateTicketDto {
    status?: TicketStatus;
    priority?: TicketPriority;
    category?: string;
    adminNotes?: string;
}

export interface TicketStats {
    total: number;
    open: number;
    closed: number;
    resolved: number;
    urgent: number;
}

export interface TicketsListParams {
    status?: TicketStatus;
    priority?: TicketPriority;
    assignedTo?: string;
    page?: number;
    limit?: number;
}

export interface User {
    id: string;
    email: string;
    profile?: {
        fullName?: string;
    };
}
