import { api } from "@/lib/api/client";
import type { AuditLog, AuditLogsListParams } from "./types";

export async function getAuditLogs(params?: AuditLogsListParams): Promise<AuditLog[]> {
    const searchParams = new URLSearchParams();
    if (params?.entityType) searchParams.set("entityType", params.entityType);
    if (params?.entityId) searchParams.set("entityId", params.entityId);
    if (params?.action) searchParams.set("action", params.action);
    if (params?.userId) searchParams.set("userId", params.userId);
    if (params?.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();
    const url = query ? `api/admin/audit-logs?${query}` : "api/admin/audit-logs";

    return api.get(url).json<AuditLog[]>();
}
