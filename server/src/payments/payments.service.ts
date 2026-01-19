import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UploadReceiptDto, RejectReceiptDto } from './dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { Prisma } from '@prisma/client';

const PAYMENT_WINDOW_HOURS = 48;

@Injectable()
export class PaymentsService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
    ) { }

    // ========== USER OPERATIONS ==========

    async uploadReceipt(orderId: string, userId: string, dto: UploadReceiptDto) {
        // Verify order exists and belongs to user
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, userId },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        // Check order can receive payment
        if (
            order.status !== OrderStatus.PAYMENT_REQUIRED &&
            order.status !== OrderStatus.PAYMENT_REJECTED
        ) {
            throw new BadRequestException(
                `Cannot upload receipt for order in ${order.status} status`,
            );
        }

        // Check payment deadline
        if (order.paymentDeadline && order.paymentDeadline < new Date()) {
            throw new BadRequestException('Payment deadline has passed');
        }

        // Create receipt
        const receipt = await this.prisma.paymentReceipt.create({
            data: {
                orderId,
                imageUrl: dto.imageUrl,
                bankName: dto.bankName,
                amount: new Prisma.Decimal(dto.amount),
                status: PaymentStatus.PENDING,
            },
        });

        // Update order status
        await this.prisma.order.update({
            where: { id: orderId },
            data: { status: OrderStatus.PAYMENT_UNDER_REVIEW },
        });

        await this.auditService.log({
            userId,
            action: 'payment.receipt_upload',
            entityType: 'payment',
            entityId: receipt.id,
            metadata: { orderId, amount: dto.amount },
        });

        return receipt;
    }

    async getOrderReceipts(orderId: string, userId: string) {
        // Verify order belongs to user
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, userId },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        return this.prisma.paymentReceipt.findMany({
            where: { orderId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // ========== ADMIN OPERATIONS ==========

    async getAllReceipts() {
        return this.prisma.paymentReceipt.findMany({
            include: {
                order: {
                    include: {
                        user: {
                            select: { id: true, email: true, profile: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getPendingReceipts() {
        return this.prisma.paymentReceipt.findMany({
            where: { status: PaymentStatus.PENDING },
            include: {
                order: {
                    include: {
                        user: {
                            select: { id: true, email: true, profile: true },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }

    async getExpiringOrders() {
        const now = new Date();
        const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        return this.prisma.order.findMany({
            where: {
                status: OrderStatus.PAYMENT_REQUIRED,
                paymentDeadline: {
                    gte: now,
                    lte: in24Hours,
                },
            },
            include: {
                user: { select: { id: true, email: true } },
                items: true,
            },
            orderBy: { paymentDeadline: 'asc' },
        });
    }

    async approveReceipt(receiptId: string, adminId: string) {
        const receipt = await this.prisma.paymentReceipt.findUnique({
            where: { id: receiptId },
            include: { order: true },
        });

        if (!receipt) {
            throw new NotFoundException(`Receipt with ID ${receiptId} not found`);
        }

        if (receipt.status !== PaymentStatus.PENDING) {
            throw new BadRequestException('Receipt has already been reviewed');
        }

        // Update receipt
        await this.prisma.paymentReceipt.update({
            where: { id: receiptId },
            data: {
                status: PaymentStatus.APPROVED,
                reviewedBy: adminId,
                reviewedAt: new Date(),
            },
        });

        // Update order status
        await this.prisma.order.update({
            where: { id: receipt.orderId },
            data: { status: OrderStatus.PAYMENT_CONFIRMED },
        });

        await this.auditService.log({
            userId: adminId,
            action: 'payment.approve',
            entityType: 'payment',
            entityId: receiptId,
            metadata: { orderId: receipt.orderId },
        });

        return { success: true, orderId: receipt.orderId };
    }

    async rejectReceipt(receiptId: string, adminId: string, dto: RejectReceiptDto) {
        const receipt = await this.prisma.paymentReceipt.findUnique({
            where: { id: receiptId },
            include: { order: true },
        });

        if (!receipt) {
            throw new NotFoundException(`Receipt with ID ${receiptId} not found`);
        }

        if (receipt.status !== PaymentStatus.PENDING) {
            throw new BadRequestException('Receipt has already been reviewed');
        }

        // Update receipt
        await this.prisma.paymentReceipt.update({
            where: { id: receiptId },
            data: {
                status: PaymentStatus.REJECTED,
                reviewedBy: adminId,
                reviewedAt: new Date(),
                rejectionReason: dto.reason,
            },
        });

        // Update order status back to allow re-upload
        await this.prisma.order.update({
            where: { id: receipt.orderId },
            data: { status: OrderStatus.PAYMENT_REJECTED },
        });

        await this.auditService.log({
            userId: adminId,
            action: 'payment.reject',
            entityType: 'payment',
            entityId: receiptId,
            metadata: { orderId: receipt.orderId, reason: dto.reason },
        });

        return { success: true, orderId: receipt.orderId };
    }

    // ========== SCHEDULER OPERATIONS ==========

    async expireOverduePayments() {
        const now = new Date();

        const expiredOrders = await this.prisma.order.findMany({
            where: {
                status: OrderStatus.PAYMENT_REQUIRED,
                paymentDeadline: { lt: now },
            },
        });

        for (const order of expiredOrders) {
            await this.prisma.order.update({
                where: { id: order.id },
                data: { status: OrderStatus.CANCELLED },
            });
        }

        return { expiredCount: expiredOrders.length };
    }

    // ========== HELPER: Transition to Payment Required ==========

    async transitionToPaymentRequired(orderId: string) {
        const now = new Date();
        const deadline = new Date(now.getTime() + PAYMENT_WINDOW_HOURS * 60 * 60 * 1000);

        return this.prisma.order.update({
            where: { id: orderId },
            data: {
                status: OrderStatus.PAYMENT_REQUIRED,
                paymentDeadline: deadline,
            },
        });
    }
}
