import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UploadDocumentDto, RejectDocumentDto } from './dto';
import { DocumentStatus } from '@prisma/client';

@Injectable()
export class OrderDocumentsService {
    constructor(private prisma: PrismaService) { }

    // ========== USER OPERATIONS ==========

    async getOrderDocuments(orderId: string, userId?: string) {
        const where: any = { id: orderId };
        if (userId) {
            where.userId = userId;
        }

        const order = await this.prisma.order.findFirst({
            where,
            include: {
                documents: {
                    include: { documentType: true },
                    orderBy: { documentType: { order: 'asc' } },
                },
            },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        return order.documents;
    }

    async uploadDocument(
        orderId: string,
        documentTypeId: string,
        userId: string,
        dto: UploadDocumentDto,
    ) {
        // Verify order belongs to user
        const order = await this.prisma.order.findFirst({
            where: { id: orderId, userId },
        });

        if (!order) {
            throw new NotFoundException(`Order with ID ${orderId} not found`);
        }

        // Find or create the document record
        const existing = await this.prisma.orderDocument.findUnique({
            where: {
                orderId_documentTypeId: { orderId, documentTypeId },
            },
        });

        if (existing) {
            // Update existing
            return this.prisma.orderDocument.update({
                where: { id: existing.id },
                data: {
                    fileUrl: dto.fileUrl,
                    fileName: dto.fileName,
                    mimeType: dto.mimeType,
                    fileSize: dto.fileSize,
                    status: DocumentStatus.UPLOADED,
                    reviewedBy: null,
                    reviewedAt: null,
                    rejectionReason: null,
                },
                include: { documentType: true },
            });
        }

        // Create new
        return this.prisma.orderDocument.create({
            data: {
                orderId,
                documentTypeId,
                fileUrl: dto.fileUrl,
                fileName: dto.fileName,
                mimeType: dto.mimeType,
                fileSize: dto.fileSize,
                status: DocumentStatus.UPLOADED,
            },
            include: { documentType: true },
        });
    }

    async removeDocument(orderId: string, docId: string, userId: string) {
        // Verify order belongs to user
        const doc = await this.prisma.orderDocument.findFirst({
            where: {
                id: docId,
                orderId,
                order: { userId },
            },
        });

        if (!doc) {
            throw new NotFoundException(`Document not found`);
        }

        // Reset to REQUIRED status instead of deleting
        return this.prisma.orderDocument.update({
            where: { id: docId },
            data: {
                fileUrl: null,
                fileName: null,
                mimeType: null,
                fileSize: null,
                status: DocumentStatus.REQUIRED,
                reviewedBy: null,
                reviewedAt: null,
                rejectionReason: null,
            },
        });
    }

    // ========== ADMIN OPERATIONS ==========

    async getAllDocuments() {
        return this.prisma.orderDocument.findMany({
            include: {
                documentType: true,
                order: {
                    include: {
                        user: { select: { id: true, email: true, profile: true } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getPendingDocuments() {
        return this.prisma.orderDocument.findMany({
            where: { status: DocumentStatus.UPLOADED },
            include: {
                documentType: true,
                order: {
                    include: {
                        user: { select: { id: true, email: true, profile: true } },
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }

    async approveDocument(docId: string, adminId: string) {
        const doc = await this.prisma.orderDocument.findUnique({
            where: { id: docId },
        });

        if (!doc) {
            throw new NotFoundException(`Document not found`);
        }

        if (doc.status !== DocumentStatus.UPLOADED) {
            throw new BadRequestException('Document is not awaiting review');
        }

        return this.prisma.orderDocument.update({
            where: { id: docId },
            data: {
                status: DocumentStatus.APPROVED,
                reviewedBy: adminId,
                reviewedAt: new Date(),
            },
            include: { documentType: true },
        });
    }

    async rejectDocument(docId: string, adminId: string, dto: RejectDocumentDto) {
        const doc = await this.prisma.orderDocument.findUnique({
            where: { id: docId },
        });

        if (!doc) {
            throw new NotFoundException(`Document not found`);
        }

        if (doc.status !== DocumentStatus.UPLOADED) {
            throw new BadRequestException('Document is not awaiting review');
        }

        return this.prisma.orderDocument.update({
            where: { id: docId },
            data: {
                status: DocumentStatus.REJECTED,
                reviewedBy: adminId,
                reviewedAt: new Date(),
                rejectionReason: dto.reason,
            },
            include: { documentType: true },
        });
    }

    // ========== HELPERS ==========

    // Create required documents for an order based on service requirements
    async createOrderDocuments(orderId: string, serviceIds: string[]) {
        // Get all required document types for these services
        const requirements = await this.prisma.serviceDocumentRequirement.findMany({
            where: { serviceId: { in: serviceIds } },
            include: { documentType: true },
        });

        // Deduplicate by document type
        const uniqueDocTypes = new Map<string, typeof requirements[0]>();
        for (const req of requirements) {
            if (!uniqueDocTypes.has(req.documentTypeId)) {
                uniqueDocTypes.set(req.documentTypeId, req);
            }
        }

        // Create OrderDocument records
        const docData = Array.from(uniqueDocTypes.values()).map((req) => ({
            orderId,
            documentTypeId: req.documentTypeId,
            status: DocumentStatus.REQUIRED,
        }));

        if (docData.length > 0) {
            await this.prisma.orderDocument.createMany({
                data: docData,
                skipDuplicates: true,
            });
        }

        return this.getOrderDocuments(orderId);
    }
}
