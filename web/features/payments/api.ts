import { api } from "@/lib/api/client";
import type { Payment, PaymentsListParams } from "./types";

export async function getPayments(params?: PaymentsListParams): Promise<Payment[]> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.orderId) searchParams.set("orderId", params.orderId);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();
    const url = query ? `api/admin/payments?${query}` : "api/admin/payments";

    return api.get(url).json<Payment[]>();
}

export async function getPayment(id: string): Promise<Payment> {
    return api.get(`api/admin/payments/${id}`).json<Payment>();
}

export async function approvePayment(id: string): Promise<Payment> {
    return api.post(`api/admin/payments/${id}/approve`).json<Payment>();
}

export async function rejectPayment(id: string, reason: string): Promise<Payment> {
    return api.post(`api/admin/payments/${id}/reject`, { json: { reason } }).json<Payment>();
}
