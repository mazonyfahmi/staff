"use client";

import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/features/orders";

interface OrderStatusBadgeProps {
    status: OrderStatus;
}

const statusConfig: Record<OrderStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    DRAFT: { label: "Draft", variant: "secondary" },
    SUBMITTED: { label: "Submitted", variant: "outline" },
    PAYMENT_REQUIRED: { label: "Payment Required", variant: "outline" },
    PAYMENT_UNDER_REVIEW: { label: "Payment Review", variant: "outline" },
    PAYMENT_REJECTED: { label: "Payment Rejected", variant: "destructive" },
    PAYMENT_CONFIRMED: { label: "Payment Confirmed", variant: "default" },
    IN_PROGRESS: { label: "In Progress", variant: "default" },
    COMPLETED: { label: "Completed", variant: "default" },
    CANCELLED: { label: "Cancelled", variant: "destructive" },
};

const statusColors: Record<OrderStatus, string> = {
    DRAFT: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
    SUBMITTED: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100",
    PAYMENT_REQUIRED: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
    PAYMENT_UNDER_REVIEW: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100",
    PAYMENT_REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
    PAYMENT_CONFIRMED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
    IN_PROGRESS: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100",
    COMPLETED: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
    CANCELLED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
    const config = statusConfig[status] || { label: status, variant: "secondary" as const };
    const colorClass = statusColors[status] || "";

    return (
        <Badge className={colorClass}>
            {config.label}
        </Badge>
    );
}
