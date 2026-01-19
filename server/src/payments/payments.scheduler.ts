import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PaymentsService } from './payments.service';

@Injectable()
export class PaymentsScheduler {
    private readonly logger = new Logger(PaymentsScheduler.name);

    constructor(private readonly paymentsService: PaymentsService) { }

    @Cron(CronExpression.EVERY_10_MINUTES)
    async handleExpiredPayments() {
        this.logger.log('Checking for expired payment deadlines...');
        const result = await this.paymentsService.expireOverduePayments();
        if (result.expiredCount > 0) {
            this.logger.warn(`Expired ${result.expiredCount} orders due to payment deadline`);
        }
    }
}
