export type OrderStatus =
    | "DRAFT"
    | "SUBMITTED"
    | "PAYMENT_REQUIRED"
    | "PAYMENT_UNDER_REVIEW"
    | "PAYMENT_REJECTED"
    | "PAYMENT_CONFIRMED"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "CANCELLED";

export type StepStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "SKIPPED";

export interface OrderItem {
    id: string;
    orderId: string;
    serviceId: string;
    serviceName: string;
    serviceNameAr?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface OrderStepStatus {
    id: string;
    orderId: string;
    stepName: string;
    stepNameAr?: string;
    stepOrder: number;
    status: StepStatus;
    notes?: string;
    startedAt?: string;
    completedAt?: string;
}

export interface UserProfile {
    id: string;
    fullName?: string;
    fullNameAr?: string;
    phone?: string;
    nationality?: string;
}

export interface OrderUser {
    id: string;
    email: string;
    profile?: UserProfile;
}

export interface Order {
    id: string;
    userId: string;
    status: OrderStatus;
    totalAmount: number;
    notes?: string;
    paymentDeadline?: string;
    createdAt: string;
    updatedAt: string;
    user?: OrderUser;
    items?: OrderItem[];
    stepStatuses?: OrderStepStatus[];
}

export interface OrdersListParams {
    status?: OrderStatus;
    search?: string;
    page?: number;
    limit?: number;
}

export interface OrdersListResponse {
    orders: Order[];
    total: number;
    page: number;
    limit: number;
}
