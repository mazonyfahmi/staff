import { api, handleApiError } from './client';
import type { Service } from '@/types';

export const servicesApi = {
    getAll: async (): Promise<Service[]> => {
        try {
            const response = await api.get('services').json<Service[]>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    getById: async (id: string): Promise<Service> => {
        try {
            const response = await api.get(`services/${id}`).json<Service>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    },

    getByType: async (type: NonNullable<Service['serviceType']>): Promise<Service[]> => {
        try {
            const response = await api.get('services', { searchParams: { type } }).json<Service[]>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    }
};
