import { api } from "@/lib/api/client";
import type { OrderDocument, DocumentsListParams } from "./types";

export async function getDocuments(params?: DocumentsListParams): Promise<OrderDocument[]> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.orderId) searchParams.set("orderId", params.orderId);

    const query = searchParams.toString();
    const url = query ? `api/admin/documents?${query}` : "api/admin/documents";

    return api.get(url).json<OrderDocument[]>();
}

export async function getDocument(id: string): Promise<OrderDocument> {
    return api.get(`api/admin/documents/${id}`).json<OrderDocument>();
}

export async function approveDocument(id: string): Promise<OrderDocument> {
    return api.post(`api/admin/documents/${id}/approve`).json<OrderDocument>();
}

export async function rejectDocument(id: string, reason: string): Promise<OrderDocument> {
    return api.post(`api/admin/documents/${id}/reject`, { json: { reason } }).json<OrderDocument>();
}
