import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { AddImageDto, UpdateImageDto } from './dto';

@Injectable()
export class ServiceGalleryService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly storageService: StorageService,
    ) { }

    async getImages(serviceId: string) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
        });
        if (!service) {
            throw new NotFoundException(`Service ${serviceId} not found`);
        }

        const images = await this.prisma.serviceImage.findMany({
            where: { serviceId },
            orderBy: { order: 'asc' },
        });

        return Promise.all(
            images.map(async (img) => ({
                ...img,
                signedUrl: await this.getSignedUrl(img.url),
            })),
        );
    }

    async addImage(serviceId: string, dto: AddImageDto) {
        const service = await this.prisma.service.findUnique({
            where: { id: serviceId },
        });
        if (!service) {
            throw new NotFoundException(`Service ${serviceId} not found`);
        }

        const maxOrder = await this.prisma.serviceImage.aggregate({
            where: { serviceId },
            _max: { order: true },
        });
        const nextOrder = (maxOrder._max.order ?? -1) + 1;

        return this.prisma.serviceImage.create({
            data: {
                serviceId,
                url: dto.url,
                alt: dto.alt,
                caption: dto.caption,
                order: nextOrder,
            },
        });
    }

    async updateImage(imageId: string, dto: UpdateImageDto) {
        const image = await this.prisma.serviceImage.findUnique({
            where: { id: imageId },
        });
        if (!image) {
            throw new NotFoundException(`Image ${imageId} not found`);
        }

        return this.prisma.serviceImage.update({
            where: { id: imageId },
            data: {
                alt: dto.alt,
                caption: dto.caption,
            },
        });
    }

    async removeImage(imageId: string) {
        const image = await this.prisma.serviceImage.findUnique({
            where: { id: imageId },
        });
        if (!image) {
            throw new NotFoundException(`Image ${imageId} not found`);
        }

        const key = this.extractKeyFromUrl(image.url);
        if (key) {
            try {
                await this.storageService.delete(key);
            } catch (error) {
                // Log but don't fail if storage delete fails
                console.warn(`Failed to delete storage key ${key}:`, error);
            }
        }

        await this.prisma.serviceImage.delete({ where: { id: imageId } });

        return { success: true };
    }

    async reorderImages(serviceId: string, orderedIds: string[]) {
        await this.prisma.$transaction(
            orderedIds.map((id, index) =>
                this.prisma.serviceImage.update({
                    where: { id },
                    data: { order: index },
                }),
            ),
        );

        return this.getImages(serviceId);
    }

    private async getSignedUrl(url: string): Promise<string> {
        const key = this.extractKeyFromUrl(url);
        if (key) {
            return this.storageService.getSignedUrl(key, 3600, false);
        }
        return url;
    }

    private extractKeyFromUrl(url: string): string | null {
        const localMatch = url.match(/\/api\/uploads\/([^?]+)/);
        if (localMatch) return localMatch[1];

        if (!url.startsWith('http') && !url.startsWith('/')) return url;

        return null;
    }
}
