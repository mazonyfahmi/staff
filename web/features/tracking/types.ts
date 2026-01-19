export type TemplateStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface TrackingStep {
    id: string;
    templateId?: string;
    name: string;
    nameAr?: string;
    description?: string;
    order: number;
}

export interface TrackingTemplate {
    id: string;
    name: string;
    status: TemplateStatus;
    version: number;
    isLatest: boolean;
    createdAt: string;
    updatedAt: string;
    steps: TrackingStep[];
}

export interface CreateTemplateDto {
    name: string;
    steps: {
        name: string;
        nameAr?: string;
        description?: string;
        order: number;
    }[];
}

export interface UpdateTemplateDto {
    name?: string;
    status?: TemplateStatus;
    steps?: {
        id?: string;
        name: string;
        nameAr?: string;
        description?: string;
        order: number;
    }[];
}
