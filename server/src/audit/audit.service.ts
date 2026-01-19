import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

interface AuditLogParams {
    userId?: string;
    userEmail?: string;
    action: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
}

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    async log(params: AuditLogParams) {
        return this.prisma.auditLog.create({
            data: {
                userId: params.userId,
                userEmail: params.userEmail,
                action: params.action,
                entityType: params.entityType,
                entityId: params.entityId,
                metadata: params.metadata,
                ipAddress: params.ipAddress,
                userAgent: params.userAgent,
            },
        });
    }

    async findAll(options: {
        entityType?: string;
        entityId?: string;
        action?: string;
        userId?: string;
        limit?: number;
    }) {
        const where: any = {};

        if (options.entityType) where.entityType = options.entityType;
        if (options.entityId) where.entityId = options.entityId;
        if (options.action) where.action = options.action;
        if (options.userId) where.userId = options.userId;

        return this.prisma.auditLog.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: options.limit ?? 100,
        });
    }

    async findByEntity(entityType: string, entityId: string) {
        return this.prisma.auditLog.findMany({
            where: { entityType, entityId },
            orderBy: { createdAt: 'desc' },
        });
    }
}
