import { api } from './client';
import type { User, AuthResponse } from '@/types';

export const authApi = {
    login: async (data: any): Promise<AuthResponse> => {
        return api.post('auth/login', { json: data }).json();
    },

    register: async (data: any): Promise<AuthResponse> => {
        return api.post('auth/register', { json: data }).json();
    },

    logout: async (): Promise<void> => {
        return api.post('auth/logout').json();
    },

    getProfile: async (): Promise<User> => {
        return api.get('users/profile').json();
    }
};
