import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateDocumentTypeDto, UpdateDocumentTypeDto } from './dto';

@Injectable()
export class DocumentTypesService {
    constructor(private prisma: PrismaService) { }

    async findAll(activeOnly = false) {
        const where: any = {};
        if (activeOnly) {
            where.isActive = true;
        }

        return this.prisma.documentType.findMany({
            where,
            orderBy: { order: 'asc' },
        });
    }

    async findOne(id: string) {
        const docType = await this.prisma.documentType.findUnique({
            where: { id },
            include: {
                serviceRequirements: {
                    include: { service: { select: { id: true, name: true, nameAr: true } } },
                },
            },
        });

        if (!docType) {
            throw new NotFoundException(`Document type with ID ${id} not found`);
        }

        return docType;
    }

    async create(dto: CreateDocumentTypeDto) {
        // Check for duplicate name
        const existing = await this.prisma.documentType.findUnique({
            where: { name: dto.name },
        });

        if (existing) {
            throw new BadRequestException(`Document type "${dto.name}" already exists`);
        }

        return this.prisma.documentType.create({
            data: {
                name: dto.name,
                nameAr: dto.nameAr,
                description: dto.description,
                descriptionAr: dto.descriptionAr,
                allowedMimeTypes: dto.allowedMimeTypes,
                maxSizeBytes: dto.maxSizeBytes,
                order: dto.order ?? 0,
            },
        });
    }

    async update(id: string, dto: UpdateDocumentTypeDto) {
        await this.findOne(id); // Ensure exists

        if (dto.name) {
            const existing = await this.prisma.documentType.findFirst({
                where: { name: dto.name, id: { not: id } },
            });

            if (existing) {
                throw new BadRequestException(`Document type "${dto.name}" already exists`);
            }
        }

        return this.prisma.documentType.update({
            where: { id },
            data: dto,
        });
    }

    async remove(id: string) {
        await this.findOne(id); // Ensure exists

        // Check if any orders are using this document type
        const usageCount = await this.prisma.orderDocument.count({
            where: { documentTypeId: id },
        });

        if (usageCount > 0) {
            throw new BadRequestException(
                `Cannot delete: ${usageCount} orders are using this document type`,
            );
        }

        await this.prisma.documentType.delete({ where: { id } });
        return { success: true };
    }

    // Add document requirement to service
    async addServiceRequirement(serviceId: string, documentTypeId: string, isMandatory = true) {
        await this.findOne(documentTypeId); // Ensure document type exists

        return this.prisma.serviceDocumentRequirement.create({
            data: {
                serviceId,
                documentTypeId,
                isMandatory,
            },
        });
    }

    // Get requirements for a service
    async getServiceRequirements(serviceId: string) {
        return this.prisma.serviceDocumentRequirement.findMany({
            where: { serviceId },
            include: { documentType: true },
        });
    }
}
