export type DocumentStatus = "REQUIRED" | "UPLOADED" | "APPROVED" | "REJECTED";

export interface DocumentType {
    id: string;
    name: string;
    nameAr: string;
    description: string | null;
}

export interface OrderDocument {
    id: string;
    orderId: string;
    documentTypeId: string;
    fileUrl: string | null;
    fileName: string | null;
    mimeType: string | null;
    fileSize: number | null;
    status: DocumentStatus;
    reviewedBy: string | null;
    reviewedAt: string | null;
    rejectionReason: string | null;
    createdAt: string;
    updatedAt: string;
    documentType: DocumentType;
    order: {
        id: string;
        user: {
            id: string;
            email: string;
            profile?: { fullName?: string } | null;
        };
    };
}

export interface DocumentsListParams {
    status?: DocumentStatus;
    orderId?: string;
}
