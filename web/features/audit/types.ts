export interface AuditLog {
    id: string;
    userId: string | null;
    userEmail: string | null;
    action: string;
    entityType: string;
    entityId: string;
    metadata: Record<string, any> | null;
    ipAddress: string | null;
    userAgent: string | null;
    createdAt: string;
}

export interface AuditLogsListParams {
    entityType?: string;
    entityId?: string;
    action?: string;
    userId?: string;
    limit?: number;
}
