import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from './storage.service';
import { OrderStatus } from '@prisma/client';

/**
 * Storage Cleanup Scheduler
 * Automatically removes files from completed orders older than 30 days
 */
@Injectable()
export class StorageScheduler {
    private readonly logger = new Logger(StorageScheduler.name);
    private readonly RETENTION_DAYS = 30;

    constructor(
        private readonly prisma: PrismaService,
        private readonly storageService: StorageService,
    ) { }

    @Cron(CronExpression.EVERY_DAY_AT_3AM)
    async handleCleanup() {
        this.logger.log('Starting storage cleanup job...');

        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - this.RETENTION_DAYS);

        try {
            // Find completed orders older than retention period
            const oldOrders = await this.prisma.order.findMany({
                where: {
                    status: OrderStatus.COMPLETED,
                    updatedAt: { lt: cutoffDate },
                },
                include: {
                    documents: true,
                    receipts: true,
                },
            });

            let deletedCount = 0;

            for (const order of oldOrders) {
                // Delete document files
                for (const doc of order.documents) {
                    if (doc.fileUrl) {
                        try {
                            // Extract key from URL if needed
                            const key = this.extractKeyFromUrl(doc.fileUrl);
                            if (key && await this.storageService.exists(key)) {
                                await this.storageService.delete(key);
                                deletedCount++;
                            }
                        } catch (error) {
                            this.logger.error(`Failed to delete document file: ${doc.fileUrl}`, error);
                        }
                    }
                }

                // Delete payment receipt images
                for (const receipt of order.receipts) {
                    if (receipt.imageUrl) {
                        try {
                            const key = this.extractKeyFromUrl(receipt.imageUrl);
                            if (key && await this.storageService.exists(key)) {
                                await this.storageService.delete(key);
                                deletedCount++;
                            }
                        } catch (error) {
                            this.logger.error(`Failed to delete receipt image: ${receipt.imageUrl}`, error);
                        }
                    }
                }
            }

            if (deletedCount > 0) {
                this.logger.log(`Storage cleanup complete. Deleted ${deletedCount} files from ${oldOrders.length} old orders.`);
            } else {
                this.logger.log('Storage cleanup complete. No files to delete.');
            }
        } catch (error) {
            this.logger.error('Storage cleanup job failed', error);
        }
    }

    /**
     * Extract storage key from various URL formats
     */
    private extractKeyFromUrl(url: string): string | null {
        if (!url) return null;

        // Handle /api/uploads/filename format
        const localMatch = url.match(/\/api\/uploads\/([^?]+)/);
        if (localMatch) {
            return localMatch[1];
        }

        // Handle S3 URL format
        const s3Match = url.match(/\/([^/]+\.[a-zA-Z0-9]+)(?:\?|$)/);
        if (s3Match) {
            return s3Match[1];
        }

        // Assume it's already a key
        return url;
    }
}
