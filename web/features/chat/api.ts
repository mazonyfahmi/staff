import { api } from "@/lib/api/client";
import type {
    Ticket,
    Message,
    AdminCreateTicketDto,
    UpdateTicketDto,
    TicketsListParams,
    TicketStats,
    User
} from "./types";

// Get all tickets with optional filters
export async function getTickets(params?: TicketsListParams): Promise<Ticket[]> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.priority) searchParams.set("priority", params.priority);
    if (params?.assignedTo) searchParams.set("assignedTo", params.assignedTo);

    const query = searchParams.toString();
    const url = query ? `api/admin/chat/tickets?${query}` : "api/admin/chat/tickets";

    return api.get(url).json<Ticket[]>();
}

// Get ticket stats
export async function getTicketStats(): Promise<TicketStats> {
    return api.get("api/admin/chat/tickets/stats").json<TicketStats>();
}

// Get available users for new conversation
export async function getAvailableUsers(): Promise<User[]> {
    return api.get("api/admin/chat/users").json<User[]>();
}

// Get single ticket
export async function getTicket(id: string): Promise<Ticket> {
    return api.get(`api/admin/chat/tickets/${id}`).json<Ticket>();
}

// Get ticket messages
export async function getMessages(ticketId: string): Promise<Message[]> {
    return api.get(`api/admin/chat/tickets/${ticketId}/messages`).json<Message[]>();
}

// Send message as admin
export async function sendMessage(ticketId: string, content: string): Promise<Message> {
    return api.post(`api/admin/chat/tickets/${ticketId}/messages`, {
        json: { content }
    }).json<Message>();
}

// Admin creates ticket for user
export async function createTicketForUser(dto: AdminCreateTicketDto): Promise<Ticket> {
    return api.post("api/admin/chat/tickets", {
        json: dto
    }).json<Ticket>();
}

// Update ticket (status, priority, category, notes)
export async function updateTicket(id: string, dto: UpdateTicketDto): Promise<Ticket> {
    return api.patch(`api/admin/chat/tickets/${id}`, {
        json: dto
    }).json<Ticket>();
}

// Close ticket
export async function closeTicket(id: string): Promise<Ticket> {
    return api.post(`api/admin/chat/tickets/${id}/close`).json<Ticket>();
}

// Resolve ticket
export async function resolveTicket(id: string): Promise<Ticket> {
    return api.post(`api/admin/chat/tickets/${id}/resolve`).json<Ticket>();
}
