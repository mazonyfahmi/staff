"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { Ticket } from "@/features/chat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Clock, CheckCircle, XCircle } from "lucide-react";

interface TicketListProps {
    tickets: Ticket[];
}

const priorityColors = {
    LOW: "bg-gray-100 text-gray-600",
    MEDIUM: "bg-blue-100 text-blue-600",
    HIGH: "bg-orange-100 text-orange-600",
    URGENT: "bg-red-100 text-red-600",
};

const statusIcons = {
    OPEN: Clock,
    RESOLVED: CheckCircle,
    CLOSED: XCircle,
};

export function TicketList({ tickets }: TicketListProps) {
    const params = useParams();
    const activeId = params.id as string;

    return (
        <div className="flex flex-col gap-2 p-4">
            {tickets.map((ticket) => {
                const isActive = activeId === ticket.id;
                const initial = ticket.user?.email?.[0]?.toUpperCase() || "U";
                const StatusIcon = statusIcons[ticket.status];

                return (
                    <Link
                        key={ticket.id}
                        href={`/chat/${ticket.id}`}
                        className={cn(
                            "flex items-start gap-3 p-3 rounded-lg transition-colors hover:bg-accent border",
                            isActive ? "bg-accent border-primary" : "bg-card border-transparent"
                        )}
                    >
                        <Avatar className="h-9 w-9">
                            <AvatarFallback>{initial}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-sm truncate block">
                                    {ticket.user?.profile?.fullName || ticket.user?.email || "Unknown User"}
                                </span>
                                <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                                    {new Date(ticket.lastMessageAt).toLocaleDateString('en-US', {
                                        hour: 'numeric',
                                        minute: 'numeric',
                                        hour12: true
                                    })}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mb-1">
                                <StatusIcon className={cn(
                                    "h-3 w-3",
                                    ticket.status === "OPEN" && "text-yellow-500",
                                    ticket.status === "RESOLVED" && "text-green-500",
                                    ticket.status === "CLOSED" && "text-gray-500",
                                )} />
                                <p className="text-sm font-medium leading-none truncate">
                                    {ticket.subject}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <p className="text-xs text-muted-foreground truncate flex-1">
                                    {ticket.lastMessage || "No messages yet"}
                                </p>
                                {ticket.priority === "URGENT" && (
                                    <AlertCircle className="h-3 w-3 text-red-500" />
                                )}
                                {ticket.priority === "HIGH" && (
                                    <Badge variant="outline" className="text-[10px] px-1 py-0 h-4 bg-orange-50 text-orange-600 border-orange-200">
                                        High
                                    </Badge>
                                )}
                            </div>
                        </div>
                        {ticket.unreadCount > 0 && (
                            <Badge variant="destructive" className="h-5 min-w-[20px] rounded-full p-0 flex items-center justify-center text-xs">
                                {ticket.unreadCount}
                            </Badge>
                        )}
                    </Link>
                );
            })}
        </div>
    );
}
