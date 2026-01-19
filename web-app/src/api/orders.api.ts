import { api, handleApiError } from './client';
import type { Order } from '@/types';

export interface CreateOrderDto {
    serviceId: string;
    totalAmount: number;
    currency: string;
}

export const ordersApi = {
    create: async (data: CreateOrderDto): Promise<Order> => {
        try {
            const response = await api.post('orders', { json: data }).json<Order>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    getAll: async (): Promise<Order[]> => {
        try {
            const response = await api.get('orders').json<Order[]>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    getById: async (id: string): Promise<Order> => {
        try {
            const response = await api.get(`orders/${id}`).json<Order>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    addItem: async (orderId: string, itemData: any): Promise<Order> => {
        try {
            const response = await api.post(`orders/${orderId}/items`, { json: itemData }).json<Order>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    submit: async (orderId: string): Promise<Order> => {
        try {
            const response = await api.post(`orders/${orderId}/submit`).json<Order>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    }
};
