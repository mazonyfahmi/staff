"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getTickets, getTicketStats, getAvailableUsers, createTicketForUser, Ticket, TicketStats, User, TicketStatus } from "@/features/chat";
import { TicketList } from "@/components/chat/ticket-list";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Search, Plus, MessageCircle, Loader2, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [stats, setStats] = useState<TicketStats | null>(null);
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    // New conversation dialog state
    const [isNewDialogOpen, setIsNewDialogOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [newSubject, setNewSubject] = useState("");
    const [newMessage, setNewMessage] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const fetchData = async () => {
        try {
            const [ticketsData, statsData] = await Promise.all([
                getTickets(statusFilter === "ALL" ? undefined : { status: statusFilter }),
                getTicketStats(),
            ]);
            setTickets(ticketsData);
            setStats(statsData);
            setIsLoading(false);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load tickets");
        }
    };

    const loadUsers = async () => {
        try {
            const usersData = await getAvailableUsers();
            setUsers(usersData);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, [statusFilter]);

    const handleCreateTicket = async () => {
        if (!selectedUserId || !newSubject.trim() || !newMessage.trim()) {
            toast.error("Please fill all fields");
            return;
        }

        setIsCreating(true);
        try {
            const ticket = await createTicketForUser({
                userId: selectedUserId,
                subject: newSubject,
                message: newMessage,
            });
            toast.success("Conversation started");
            setIsNewDialogOpen(false);
            setSelectedUserId("");
            setNewSubject("");
            setNewMessage("");
            fetchData();
            router.push(`/chat/${ticket.id}`);
        } catch (error) {
            toast.error("Failed to create conversation");
        } finally {
            setIsCreating(false);
        }
    };

    const openNewDialog = () => {
        loadUsers();
        setIsNewDialogOpen(true);
    };

    const filteredTickets = tickets.filter(ticket => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            ticket.subject.toLowerCase().includes(query) ||
            ticket.user?.email.toLowerCase().includes(query) ||
            ticket.user?.profile?.fullName?.toLowerCase().includes(query)
        );
    });

    return (
        <div className="flex h-[calc(100vh-4rem)] border rounded-lg overflow-hidden bg-background">
            {/* Sidebar */}
            <div className="w-80 border-r flex flex-col bg-muted/30">
                {/* Header with New Button */}
                <div className="p-4 border-b space-y-3">
                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold flex items-center gap-2">
                            <MessageCircle className="h-5 w-5" />
                            Messages
                        </h2>
                        <Button size="sm" onClick={openNewDialog}>
                            <Plus className="h-4 w-4 mr-1" />
                            New
                        </Button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            className="pl-9"
                            placeholder="Search conversations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Stats */}
                {stats && (
                    <div className="px-4 py-2 border-b flex gap-2 flex-wrap">
                        <Badge
                            variant={statusFilter === "ALL" ? "default" : "outline"}
                            className="cursor-pointer"
                            onClick={() => setStatusFilter("ALL")}
                        >
                            All ({stats.total})
                        </Badge>
                        <Badge
                            variant={statusFilter === "OPEN" ? "default" : "outline"}
                            className="cursor-pointer bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20"
                            onClick={() => setStatusFilter("OPEN")}
                        >
                            <Clock className="h-3 w-3 mr-1" />
                            Open ({stats.open})
                        </Badge>
                        <Badge
                            variant={statusFilter === "RESOLVED" ? "default" : "outline"}
                            className="cursor-pointer bg-green-500/10 text-green-600 hover:bg-green-500/20"
                            onClick={() => setStatusFilter("RESOLVED")}
                        >
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Resolved ({stats.resolved})
                        </Badge>
                        {stats.urgent > 0 && (
                            <Badge variant="destructive" className="cursor-pointer">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Urgent ({stats.urgent})
                            </Badge>
                        )}
                    </div>
                )}

                {/* Ticket List */}
                <div className="flex-1 overflow-y-auto">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-32">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : filteredTickets.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                            <p>No conversations found</p>
                        </div>
                    ) : (
                        <TicketList tickets={filteredTickets} />
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {children}
            </div>

            {/* New Conversation Dialog */}
            <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Start New Conversation</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Select User</Label>
                            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a user..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {users.map((user) => (
                                        <SelectItem key={user.id} value={user.id}>
                                            {user.profile?.fullName || user.email}
                                            {user.profile?.fullName && (
                                                <span className="text-muted-foreground ml-2">
                                                    ({user.email})
                                                </span>
                                            )}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Subject</Label>
                            <Input
                                placeholder="Conversation subject..."
                                value={newSubject}
                                onChange={(e) => setNewSubject(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Message</Label>
                            <Textarea
                                placeholder="Type your message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                rows={4}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsNewDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreateTicket} disabled={isCreating}>
                            {isCreating ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                "Start Conversation"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
