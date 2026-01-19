import { api } from "@/lib/api/client";

export interface HealthResponse {
    status: string;
    uptime: number;
    timestamp: string;
}

export async function getHealth(): Promise<HealthResponse> {
    return api.get("api/health").json<HealthResponse>();
}
