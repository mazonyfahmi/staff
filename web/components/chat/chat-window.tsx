"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Message } from "@/features/chat";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ChatWindowProps {
    messages: Message[];
    currentUserId: string; // Assuming we can pass this or infer it
}

export function ChatWindow({ messages }: ChatWindowProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => {
                const isAdmin = message.senderType === "ADMIN";

                return (
                    <div
                        key={message.id}
                        className={cn(
                            "flex gap-3 max-w-[80%]",
                            isAdmin ? "ml-auto flex-row-reverse" : "mr-auto"
                        )}
                    >
                        <Avatar className="h-8 w-8 mt-1">
                            <AvatarFallback className={isAdmin ? "bg-primary text-primary-foreground" : ""}>
                                {isAdmin ? "A" : "U"}
                            </AvatarFallback>
                        </Avatar>

                        <div className={cn(
                            "rounded-lg p-3 text-sm",
                            isAdmin ? "bg-primary text-primary-foreground" : "bg-muted"
                        )}>
                            {message.content}
                            <div className={cn(
                                "text-[10px] mt-1 opacity-70 text-right",
                                isAdmin ? "text-primary-foreground" : "text-muted-foreground"
                            )}>
                                {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    </div>
                );
            })}
            <div ref={bottomRef} />
        </div>
    );
}
