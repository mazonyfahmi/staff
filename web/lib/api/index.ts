import { api } from "./client";

export const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    // Ensure we handle JSON body if passed as string
    const headers = new Headers(options.headers);
    if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
        try {
            JSON.parse(options.body);
            headers.set('Content-Type', 'application/json');
        } catch (e) {
            // Not a JSON string
        }
    }

    // ky throws if url starts with / when prefixUrl is set
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;

    const response = await api(cleanUrl, {
        ...options,
        headers,
    });

    if (response.status === 204) {
        return null;
    }

    return response.json();
};

export { api };
