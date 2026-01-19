export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    nationality: string;
    dateOfBirth?: string;
    passportNumber?: string;
    passportExpiry?: string;
    profileImage?: string;
    passportImage?: string;
    role?: string;
    name?: string;
}

export interface Service {
    id: string;
    type: 'tourist-visa' | 'umrah-visa' | 'umrah-package';
    country: string;
    name: string;
    nameAr: string;
    price: number;
    description: string;
    descriptionAr: string;
    iconUrl?: string;
    image?: string;
    duration?: string;
    isActive: boolean;
    serviceType?: 'UMRAH_VISA' | 'UMRAH_PACKAGE' | 'TOURIST_VISA';
    features?: string[];
    featuresAr?: string[];
    requirements?: string[];
    requirementsAr?: string[];
}

export interface Order {
    id: string;
    userId: string;
    serviceId: string;
    serviceName?: string;
    serviceNameAr?: string;
    status: 'pending' | 'payment-review' | 'processing' | 'approved' | 'rejected' | 'completed';
    paymentStatus: 'pending' | 'verified' | 'rejected';
    paymentMethod?: string;
    paymentReceipt?: string;
    totalAmount: number;
    currency: string;
    travelers?: any[];
    contactDetails?: any;
    createdAt: string;
    updatedAt?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
    expiresAt?: string;
}

export interface Banner {
    id: string;
    title: string;
    titleAr?: string;
    description?: string; // Sometimes used as subtitle
    descriptionAr?: string;
    imageUrl: string;
    linkUrl?: string;
    isActive: boolean;
    order: number;
}
