export interface Banner {
    id: string;
    title: string;
    titleAr?: string;
    imageUrl: string;
    linkUrl?: string;
    isActive: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateBannerData {
    title: string;
    titleAr?: string;
    imageUrl: string;
    linkUrl?: string;
    isActive?: boolean;
    order?: number;
}

export interface UpdateBannerData extends Partial<CreateBannerData> { }

export interface Service {
    id: string;
    name: string;
    nameAr?: string;
    description?: string;
    descriptionAr?: string;
    iconUrl?: string;
    price: number;
    serviceType?: 'UMRAH_VISA' | 'UMRAH_PACKAGE' | 'TOURIST_VISA';
    requirements?: string;
    requirementsAr?: string;
    // Bank Info
    bankName?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    bankBranch?: string;
    isActive: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateServiceData {
    name: string;
    nameAr?: string;
    description?: string;
    descriptionAr?: string;
    requirements?: string;
    requirementsAr?: string;
    iconUrl?: string;
    price: number;
    serviceType?: 'UMRAH_VISA' | 'UMRAH_PACKAGE' | 'TOURIST_VISA';
    // Bank Info
    bankName?: string;
    bankAccountName?: string;
    bankAccountNumber?: string;
    bankBranch?: string;
    isActive?: boolean;
    order?: number;
}

export interface UpdateServiceData extends Partial<CreateServiceData> { }

export interface UploadResponse {
    url: string;
    filename: string;
}
