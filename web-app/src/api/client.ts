import ky from 'ky';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const api = ky.create({
    prefixUrl: API_BASE_URL,
    credentials: 'include', // For HTTP-only cookies if used primarily, but we also use Authorization header for JWT as per plan
    hooks: {
        beforeRequest: [
            (request) => {
                const token = localStorage.getItem('auth_token');
                if (token) {
                    request.headers.set('Authorization', `Bearer ${token}`);
                }
            },
        ],
        afterResponse: [
            async (_request, _options, response) => {
                if (response.status === 401) {
                    localStorage.removeItem('auth_token');
                    // Only redirect if not already on login page to avoid loops
                    if (!window.location.pathname.includes('/login')) {
                        window.location.href = '/login';
                    }
                }
                return response;
            },
        ],
    },
});

// Helper for handling errors
export async function handleApiError(error: unknown): Promise<never> {
    if (error instanceof Error) {
        throw error;
    }
    // Ky errors
    if (typeof error === 'object' && error !== null && 'response' in error) {
        const err = error as { response: Response };
        const body = await err.response.json().catch(() => ({}));
        throw new Error(body.message || err.response.statusText);
    }
    throw new Error('An unknown error occurred');
}
