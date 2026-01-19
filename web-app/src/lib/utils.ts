import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date, locale?: any): string {
    return new Date(date).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

export function formatCurrency(amount: number, currency = 'SAR', locale?: any): string {
    return new Intl.NumberFormat(locale === 'ar' ? 'ar-SA' : 'en-US', {
        style: 'currency',
        currency: currency,
    }).format(amount);
}

export function sanitizeUrl(url: string | undefined | null): string {
    if (!url) return '';
    try {
        // Check for absolute URLs
        const parsed = new URL(url);
        if (['http:', 'https:'].includes(parsed.protocol)) {
            return url;
        }
    } catch {
        // Check for safe relative paths
        if (url.startsWith('/') && !url.startsWith('//')) {
            return url;
        }
    }
    return '';
}
