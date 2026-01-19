"use client";

import { Badge } from "@/components/ui/badge";
import type { DocumentStatus } from "@/features/documents";

interface DocumentStatusBadgeProps {
    status: DocumentStatus;
}

const statusConfig: Record<DocumentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
    REQUIRED: { label: "Required", variant: "secondary" },
    UPLOADED: { label: "Pending Review", variant: "outline" },
    APPROVED: { label: "Approved", variant: "default" },
    REJECTED: { label: "Rejected", variant: "destructive" },
};

const statusColors: Record<DocumentStatus, string> = {
    REQUIRED: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100",
    UPLOADED: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
    APPROVED: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
    REJECTED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
};

export function DocumentStatusBadge({ status }: DocumentStatusBadgeProps) {
    const config = statusConfig[status] || { label: status, variant: "secondary" as const };
    const colorClass = statusColors[status] || "";

    return (
        <Badge className={colorClass}>
            {config.label}
        </Badge>
    );
}
