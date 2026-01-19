"use client";

import { useState, useEffect, use } from "react";
import {
    getMessages,
    sendMessage,
    getTicket,
    closeTicket,
    resolveTicket,
    updateTicket,
    type Message,
    type Ticket,
    type TicketPriority
} from "@/features/chat";
import { ChatWindow } from "@/components/chat/chat-window";
import { ChatInput } from "@/components/chat/chat-input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Loader2,
    CheckCircle2,
    XCircle,
    MoreVertical,
    Clock,
    AlertCircle,
    User
} from "lucide-react";
import { toast } from "sonner";

interface ChatPageProps {
    params: Promise<{ id: string }>;
}

const priorityOptions: { value: TicketPriority; label: string; color: string }[] = [
    { value: "LOW", label: "Low", color: "bg-gray-100 text-gray-600" },
    { value: "MEDIUM", label: "Medium", color: "bg-blue-100 text-blue-600" },
    { value: "HIGH", label: "High", color: "bg-orange-100 text-orange-600" },
    { value: "URGENT", label: "Urgent", color: "bg-red-100 text-red-600" },
];

const statusBadges = {
    OPEN: { label: "Open", icon: Clock, color: "bg-yellow-100 text-yellow-700" },
    RESOLVED: { label: "Resolved", icon: CheckCircle2, color: "bg-green-100 text-green-700" },
    CLOSED: { label: "Closed", icon: XCircle, color: "bg-gray-100 text-gray-700" },
};

export default function ChatDetailsPage({ params }: ChatPageProps) {
    const { id } = use(params);
    const [ticket, setTicket] = useState<Ticket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [ticketData, messagesData] = await Promise.all([
                getTicket(id),
                getMessages(id)
            ]);
            setTicket(ticketData);
            setMessages(messagesData);
            setIsLoading(false);
        } catch {
            toast.error("Failed to load conversation");
        }
    };

    // Initial load and poll
    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 5000); // 5s poll
        return () => clearInterval(interval);
    }, [id]);

    const handleSend = async (content: string) => {
        // Optimistic UI
        const tempId = Date.now().toString();
        const tempMsg: Message = {
            id: tempId,
            ticketId: id,
            senderId: "admin",
            senderType: "ADMIN",
            content,
            createdAt: new Date().toISOString()
        };

        setMessages(prev => [...prev, tempMsg]);

        try {
            await sendMessage(id, content);
            // Wait for poll to sync real data
        } catch {
            toast.error("Failed to send message");
            setMessages(prev => prev.filter(m => m.id !== tempId));
        }
    };

    const handleClose = async () => {
        if (!confirm("Are you sure you want to close this ticket?")) return;
        try {
            await closeTicket(id);
            toast.success("Ticket closed successfully");
            fetchData();
        } catch {
            toast.error("Failed to close ticket");
        }
    };

    const handleResolve = async () => {
        try {
            await resolveTicket(id);
            toast.success("Ticket marked as resolved");
            fetchData();
        } catch {
            toast.error("Failed to resolve ticket");
        }
    };

    const handlePriorityChange = async (priority: TicketPriority) => {
        try {
            await updateTicket(id, { priority });
            toast.success("Priority updated");
            fetchData();
        } catch {
            toast.error("Failed to update priority");
        }
    };

    if (isLoading && !ticket) return <div className="flex-1 flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    const StatusBadge = ticket ? statusBadges[ticket.status] : null;
    const currentPriority = priorityOptions.find(p => p.value === ticket?.priority);

    return (
        <>
            {/* Header */}
            <div className="h-16 border-b flex items-center justify-between px-4 bg-background">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <span className="font-semibold block">
                                {ticket?.user?.profile?.fullName || ticket?.user?.email}
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {ticket?.subject}
                            </span>
                        </div>
                    </div>

                    {/* Status Badge */}
                    {StatusBadge && (
                        <Badge className={StatusBadge.color}>
                            <StatusBadge.icon className="h-3 w-3 mr-1" />
                            {StatusBadge.label}
                        </Badge>
                    )}

                    {/* Priority Selector */}
                    <Select
                        value={ticket?.priority}
                        onValueChange={(value) => handlePriorityChange(value as TicketPriority)}
                    >
                        <SelectTrigger className="w-[120px] h-8">
                            <SelectValue>
                                <Badge className={currentPriority?.color}>
                                    {currentPriority?.label}
                                </Badge>
                            </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            {priorityOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    <Badge className={option.color}>{option.label}</Badge>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    {ticket?.status === 'OPEN' && (
                        <>
                            <Button variant="outline" size="sm" onClick={handleResolve}>
                                <CheckCircle2 className="mr-2 h-4 w-4 text-green-500" />
                                Resolve
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={handleClose} className="text-destructive">
                                        <XCircle className="mr-2 h-4 w-4" />
                                        Close Ticket
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </>
                    )}
                    {ticket?.status === 'RESOLVED' && (
                        <Badge className="bg-green-100 text-green-700">
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Resolved
                        </Badge>
                    )}
                    {ticket?.status === 'CLOSED' && (
                        <Badge className="bg-gray-100 text-gray-700">
                            <XCircle className="h-4 w-4 mr-1" />
                            Closed
                        </Badge>
                    )}
                </div>
            </div>

            <ChatWindow messages={messages} currentUserId="admin" />

            {ticket?.status === 'OPEN' && (
                <ChatInput onSend={handleSend} />
            )}

            {ticket?.status !== 'OPEN' && (
                <div className="p-4 border-t text-center text-muted-foreground text-sm bg-muted/50">
                    This conversation is {ticket?.status?.toLowerCase()}. You cannot send new messages.
                </div>
            )}
        </>
    );
}
