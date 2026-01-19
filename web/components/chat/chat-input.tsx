"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SendHorizontal } from "lucide-react";

interface ChatInputProps {
    onSend: (content: string) => void;
    disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
    const [message, setMessage] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim() || disabled) return;
        onSend(message);
        setMessage("");
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 border-t flex gap-2">
            <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                disabled={disabled}
                className="flex-1"
            />
            <Button type="submit" size="icon" disabled={disabled || !message.trim()}>
                <SendHorizontal className="h-5 w-5" />
            </Button>
        </form>
    );
}
