export type PaymentStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PaymentMethod = "BANK_TRANSFER" | "CASH" | "ONLINE";

export interface PaymentReceipt {
    id: string;
    fileUrl: string;
    uploadedAt: string;
    reviewedAt?: string;
    reviewedBy?: string;
    rejectionReason?: string;
}

export interface Payment {
    id: string;
    orderId: string;
    amount: number;
    method: PaymentMethod;
    status: PaymentStatus;
    transactionId?: string;
    receipt?: PaymentReceipt;
    createdAt: string;
    updatedAt: string;
    order?: {
        totalAmount: number;
        user: {
            email: string;
        };
    };
}

export interface PaymentsListParams {
    status?: PaymentStatus;
    orderId?: string;
    page?: number;
    limit?: number;
}
