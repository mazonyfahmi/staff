import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { NotificationType } from '@prisma/client';

interface CreateNotificationParams {
    userId: string;
    type: NotificationType;
    title: string;
    titleAr?: string;
    body?: string;
    bodyAr?: string;
    entityType?: string;
    entityId?: string;
}

@Injectable()
export class NotificationsService {
    constructor(
        private prisma: PrismaService,
        private emailService: EmailService,
    ) { }

    async findByUser(userId: string, limit = 50) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }

    async getUnreadCount(userId: string) {
        const count = await this.prisma.notification.count({
            where: { userId, isRead: false },
        });
        return { count };
    }

    async markAsRead(id: string, userId: string) {
        return this.prisma.notification.updateMany({
            where: { id, userId },
            data: { isRead: true, readAt: new Date() },
        });
    }

    async markAllAsRead(userId: string) {
        return this.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true, readAt: new Date() },
        });
    }

    async delete(id: string, userId: string) {
        return this.prisma.notification.deleteMany({
            where: { id, userId },
        });
    }

    // ========== INTERNAL CREATION METHODS ==========

    async create(params: CreateNotificationParams) {
        return this.prisma.notification.create({
            data: {
                userId: params.userId,
                type: params.type,
                title: params.title,
                titleAr: params.titleAr,
                body: params.body,
                bodyAr: params.bodyAr,
                entityType: params.entityType,
                entityId: params.entityId,
            },
        });
    }

    // Order status notifications
    async notifyOrderStatusChange(
        userId: string,
        orderId: string,
        status: string,
    ) {
        const messages: Record<string, { title: string; titleAr: string; body?: string; bodyAr?: string }> = {
            SUBMITTED: {
                title: 'Order Submitted',
                titleAr: 'تم تقديم الطلب',
                body: 'Your order has been submitted successfully.',
                bodyAr: 'تم تقديم طلبك بنجاح.',
            },
            PAYMENT_REQUIRED: {
                title: 'Payment Required',
                titleAr: 'الدفع مطلوب',
                body: 'Please upload your payment receipt within 48 hours.',
                bodyAr: 'يرجى رفع إيصال الدفع خلال 48 ساعة.',
            },
            PAYMENT_CONFIRMED: {
                title: 'Payment Confirmed',
                titleAr: 'تم تأكيد الدفع',
                body: 'Your payment has been confirmed.',
                bodyAr: 'تم تأكيد الدفع الخاص بك.',
            },
            IN_PROGRESS: {
                title: 'Order In Progress',
                titleAr: 'الطلب قيد التنفيذ',
                body: 'Your order is now being processed.',
                bodyAr: 'طلبك قيد المعالجة الآن.',
            },
            COMPLETED: {
                title: 'Order Completed',
                titleAr: 'اكتمل الطلب',
                body: 'Your order has been completed successfully!',
                bodyAr: 'تم إكمال طلبك بنجاح!',
            },
            CANCELLED: {
                title: 'Order Cancelled',
                titleAr: 'تم إلغاء الطلب',
                body: 'Your order has been cancelled.',
                bodyAr: 'تم إلغاء طلبك.',
            },
        };

        const msg = messages[status];
        if (!msg) return;

        // Create in-app notification
        const notification = await this.create({
            userId,
            type: NotificationType.ORDER_STATUS,
            title: msg.title,
            titleAr: msg.titleAr,
            body: msg.body,
            bodyAr: msg.bodyAr,
            entityType: 'order',
            entityId: orderId,
        });

        // Send email notification
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (user?.email) {
            const order = await this.prisma.order.findUnique({ where: { id: orderId } });
            const emailData = { to: user.email, orderNumber: order?.orderNumber || orderId };

            switch (status) {
                case 'SUBMITTED':
                    this.emailService.sendOrderSubmitted(emailData);
                    break;
                case 'PAYMENT_REQUIRED':
                    this.emailService.sendPaymentRequired({ ...emailData, deadline: order?.paymentDeadline?.toISOString() });
                    break;
                case 'PAYMENT_CONFIRMED':
                    this.emailService.sendPaymentConfirmed(emailData);
                    break;
                case 'IN_PROGRESS':
                    this.emailService.sendOrderInProgress(emailData);
                    break;
                case 'COMPLETED':
                    this.emailService.sendOrderCompleted(emailData);
                    break;
            }
        }

        return notification;
    }

    // Payment notifications
    async notifyPaymentRejected(userId: string, orderId: string, reason?: string) {
        const notification = await this.create({
            userId,
            type: NotificationType.PAYMENT_STATUS,
            title: 'Payment Rejected',
            titleAr: 'تم رفض الدفع',
            body: reason || 'Your payment receipt has been rejected. Please re-upload.',
            bodyAr: reason || 'تم رفض إيصال الدفع. يرجى إعادة الرفع.',
            entityType: 'order',
            entityId: orderId,
        });

        // Send email
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        if (user?.email) {
            this.emailService.sendPaymentRejected({
                to: user.email,
                orderNumber: order?.orderNumber || orderId,
                reason,
            });
        }

        return notification;
    }

    // Document notifications
    async notifyDocumentApproved(userId: string, orderId: string, docName: string) {
        return this.create({
            userId,
            type: NotificationType.DOCUMENT_STATUS,
            title: 'Document Approved',
            titleAr: 'تم قبول المستند',
            body: `Your document "${docName}" has been approved.`,
            bodyAr: `تم قبول مستند "${docName}".`,
            entityType: 'order',
            entityId: orderId,
        });
    }

    async notifyDocumentRejected(userId: string, orderId: string, docName: string, reason?: string) {
        return this.create({
            userId,
            type: NotificationType.DOCUMENT_STATUS,
            title: 'Document Rejected',
            titleAr: 'تم رفض المستند',
            body: reason || `Your document "${docName}" has been rejected. Please re-upload.`,
            bodyAr: reason || `تم رفض مستند "${docName}". يرجى إعادة الرفع.`,
            entityType: 'order',
            entityId: orderId,
        });
    }
}
