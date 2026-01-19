import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';

interface OrderEmailData {
    to: string;
    orderNumber: string;
    userName?: string;
}

interface PaymentEmailData extends OrderEmailData {
    deadline?: string;
    reason?: string;
}

@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private readonly enabled: boolean;

    constructor(
        private readonly mailerService: MailerService,
        private readonly configService: ConfigService,
    ) {
        this.enabled = !!this.configService.get<string>('SMTP_HOST');
        if (!this.enabled) {
            this.logger.warn('📧 Email service disabled - SMTP_HOST not configured');
        } else {
            this.logger.log('📧 Email service enabled');
        }
    }

    private async sendMail(options: {
        to: string;
        subject: string;
        template: string;
        context: Record<string, any>;
    }): Promise<boolean> {
        if (!this.enabled) {
            this.logger.debug(`Email skipped (disabled): ${options.subject} to ${options.to}`);
            return false;
        }

        try {
            await this.mailerService.sendMail(options);
            this.logger.log(`Email sent: ${options.subject} to ${options.to}`);
            return true;
        } catch (error) {
            this.logger.error(`Failed to send email: ${options.subject} to ${options.to}`, error);
            return false;
        }
    }

    // ========== Order Status Emails ==========

    async sendOrderSubmitted(data: OrderEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Order Submitted Successfully - Sawa',
            template: 'order-submitted',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
            },
        });
    }

    async sendPaymentRequired(data: PaymentEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Payment Required - Sawa',
            template: 'payment-required',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
                deadline: data.deadline,
            },
        });
    }

    async sendPaymentConfirmed(data: OrderEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Payment Confirmed - Sawa',
            template: 'payment-confirmed',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
            },
        });
    }

    async sendPaymentRejected(data: PaymentEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Payment Rejected - Action Required - Sawa',
            template: 'payment-rejected',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
                reason: data.reason || 'Please contact support for more details.',
            },
        });
    }

    async sendOrderCompleted(data: OrderEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Order Completed - Sawa',
            template: 'order-completed',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
            },
        });
    }

    async sendOrderInProgress(data: OrderEmailData): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Your Order is Being Processed - Sawa',
            template: 'order-in-progress',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
            },
        });
    }

    // ========== Document Emails ==========

    async sendDocumentApproved(data: OrderEmailData & { documentName: string }): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Document Approved - Sawa',
            template: 'document-approved',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
                documentName: data.documentName,
            },
        });
    }

    async sendDocumentRejected(data: OrderEmailData & { documentName: string; reason?: string }): Promise<boolean> {
        return this.sendMail({
            to: data.to,
            subject: 'Document Rejected - Action Required - Sawa',
            template: 'document-rejected',
            context: {
                orderNumber: data.orderNumber,
                userName: data.userName || 'Customer',
                documentName: data.documentName,
                reason: data.reason || 'Please upload a clearer version.',
            },
        });
    }
}
