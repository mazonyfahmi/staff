import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../../audit/audit.service';
import { StorageService } from '../../storage/storage.service';
import { CreateServiceDto, UpdateServiceDto } from './dto';
import { Prisma, ServiceType } from '@prisma/client';

@Injectable()
export class ServicesService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
        private storageService: StorageService,
    ) { }

    async findAllActive(type?: ServiceType) {
        const where: Prisma.ServiceWhereInput = { isActive: true };
        if (type) {
            where.serviceType = type;
        }

        const services = await this.prisma.service.findMany({
            where,
            orderBy: { order: 'asc' },
        });
        return Promise.all(services.map(s => this.signServiceValues(s)));
    }

    async findAll() {
        const services = await this.prisma.service.findMany({
            orderBy: { order: 'asc' },
        });
        return Promise.all(services.map(s => this.signServiceValues(s)));
    }

    async findOne(id: string) {
        const service = await this.prisma.service.findUnique({ where: { id } });
        if (!service) {
            throw new NotFoundException(`Service with ID ${id} not found`);
        }
        return this.signServiceValues(service);
    }

    async create(dto: CreateServiceDto, adminId?: string) {
        const service = await this.prisma.service.create({
            data: {
                ...dto,
                serviceType: dto.serviceType as ServiceType,
                price: new Prisma.Decimal(dto.price),
            },
        });

        await this.auditService.log({
            userId: adminId,
            action: 'service.create',
            entityType: 'service',
            entityId: service.id,
            metadata: { name: dto.name },
        });

        return service;
    }

    async update(id: string, dto: UpdateServiceDto, adminId?: string) {
        await this.findOne(id); // Ensure exists
        const data: any = { ...dto };
        if (dto.serviceType) {
            data.serviceType = dto.serviceType as ServiceType;
        }
        if (dto.price !== undefined) {
            data.price = new Prisma.Decimal(dto.price);
        }
        const service = await this.prisma.service.update({
            where: { id },
            data,
        });

        await this.auditService.log({
            userId: adminId,
            action: 'service.update',
            entityType: 'service',
            entityId: id,
            metadata: dto,
        });

        return service;
    }

    async remove(id: string, adminId?: string) {
        await this.findOne(id); // Ensure exists
        const service = await this.prisma.service.delete({ where: { id } });

        await this.auditService.log({
            userId: adminId,
            action: 'service.delete',
            entityType: 'service',
            entityId: id,
        });

        // Cleanup associated file if it exists
        if (service.iconUrl) {
            const key = this.extractKeyFromUrl(service.iconUrl);
            if (key) await this.storageService.delete(key);
        }

        return service;
    }

    private async signServiceValues(service: any) {
        if (!service.iconUrl) return service;

        // If it's already a full URL (external), ignore
        if (service.iconUrl.startsWith('http') && !service.iconUrl.includes('/api/uploads/')) {
            return service;
        }

        const key = this.extractKeyFromUrl(service.iconUrl);
        if (key) {
            const signedUrl = await this.storageService.getSignedUrl(key, 3600, false);
            return { ...service, iconUrl: signedUrl };
        }
        return service;
    }

    private extractKeyFromUrl(url: string): string | null {
        // Handle /api/uploads/filename format
        const localMatch = url.match(/\/api\/uploads\/([^?]+)/);
        if (localMatch) return localMatch[1];

        // Handle just the key
        if (!url.startsWith('http') && !url.startsWith('/')) return url;

        return null;
    }
}
