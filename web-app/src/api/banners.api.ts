import { api, handleApiError } from './client';
import type { Banner } from '@/types';

export const bannersApi = {
    getAll: async (): Promise<Banner[]> => {
        try {
            const response = await api.get('banners').json<Banner[]>();
            return response;
        } catch (error) {
            return handleApiError(error);
        }
    }
};
