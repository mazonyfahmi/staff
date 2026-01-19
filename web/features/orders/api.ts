import { api } from "@/lib/api/client";
import type { Order, OrdersListParams, OrdersListResponse } from "./types";

export async function getOrders(params?: OrdersListParams): Promise<Order[]> {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.set("status", params.status);
    if (params?.search) searchParams.set("search", params.search);
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));

    const query = searchParams.toString();
    const url = query ? `api/admin/orders?${query}` : "api/admin/orders";

    return api.get(url).json<Order[]>();
}

export async function getOrder(id: string): Promise<Order> {
    return api.get(`api/admin/orders/${id}`).json<Order>();
}

export async function updateOrderNotes(id: string, notes: string): Promise<Order> {
    return api.patch(`api/admin/orders/${id}/notes`, { json: { notes } }).json<Order>();
}

export async function cancelOrder(id: string): Promise<Order> {
    return api.post(`api/admin/orders/${id}/cancel`).json<Order>();
}

// Timeline/Tracking endpoints
export async function getOrderTimeline(orderId: string) {
    return api.get(`api/admin/orders/${orderId}/timeline`).json();
}

export async function completeOrderStep(orderId: string, stepId: string) {
    return api.post(`api/admin/orders/${orderId}/steps/${stepId}/complete`).json();
}

export async function skipOrderStep(orderId: string, stepId: string) {
    return api.post(`api/admin/orders/${orderId}/steps/${stepId}/skip`).json();
}
