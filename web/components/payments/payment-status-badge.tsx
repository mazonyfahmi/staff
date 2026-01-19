"use client";

import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/features/payments";

interface PaymentStatusBadgeProps {
    status: PaymentStatus;
}

const statusConfig: Record<PaymentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    PENDING: { label: "Pending Review", variant: "secondary" },
    APPROVED: { label: "Approved", variant: "default" },
    REJECTED: { label: "Rejected", variant: "destructive" },
};

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
    const config = statusConfig[status];
    return (
        <Badge variant={config.variant}>
            {config.label}
        </Badge>
    );
}
