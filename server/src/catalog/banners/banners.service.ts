import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../../audit/audit.service';
import { StorageService } from '../../storage/storage.service';
import { CreateBannerDto, UpdateBannerDto } from './dto';

@Injectable()
export class BannersService {
    constructor(
        private prisma: PrismaService,
        private auditService: AuditService,
        private storageService: StorageService,
    ) { }

    async findAllActive() {
        const banners = await this.prisma.banner.findMany({
            where: { isActive: true },
            orderBy: { order: 'asc' },
        });
        return Promise.all(banners.map(b => this.signBannerValues(b)));
    }

    async findAll() {
        const banners = await this.prisma.banner.findMany({
            orderBy: { order: 'asc' },
        });
        return Promise.all(banners.map(b => this.signBannerValues(b)));
    }

    async findOne(id: string) {
        const banner = await this.prisma.banner.findUnique({ where: { id } });
        if (!banner) {
            throw new NotFoundException(`Banner with ID ${id} not found`);
        }
        return this.signBannerValues(banner);
    }

    async create(dto: CreateBannerDto, adminId?: string) {
        const banner = await this.prisma.banner.create({ data: dto });

        await this.auditService.log({
            userId: adminId,
            action: 'banner.create',
            entityType: 'banner',
            entityId: banner.id,
            metadata: { title: dto.title },
        });

        return banner;
    }

    async update(id: string, dto: UpdateBannerDto, adminId?: string) {
        await this.findOne(id); // Ensure exists
        const banner = await this.prisma.banner.update({
            where: { id },
            data: dto,
        });

        await this.auditService.log({
            userId: adminId,
            action: 'banner.update',
            entityType: 'banner',
            entityId: id,
            metadata: dto,
        });

        return banner;
    }

    async remove(id: string, adminId?: string) {
        await this.findOne(id); // Ensure exists
        const banner = await this.prisma.banner.delete({ where: { id } });

        await this.auditService.log({
            userId: adminId,
            action: 'banner.delete',
            entityType: 'banner',
            entityId: id,
        });

        // Cleanup associated file if it exists
        if (banner.imageUrl) {
            const key = this.extractKeyFromUrl(banner.imageUrl);
            if (key) await this.storageService.delete(key);
        }

        return banner;
    }

    private async signBannerValues(banner: any) {
        if (!banner.imageUrl) return banner;

        // If it's already a full URL (external), ignore
        if (banner.imageUrl.startsWith('http') && !banner.imageUrl.includes('/api/uploads/')) {
            return banner;
        }

        const key = this.extractKeyFromUrl(banner.imageUrl);
        if (key) {
            const signedUrl = await this.storageService.getSignedUrl(key, 3600, false);
            return { ...banner, imageUrl: signedUrl };
        }
        return banner;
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
