import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ServiceGalleryService } from './service-gallery.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';
import { AddImageDto, UpdateImageDto, ReorderImagesDto } from './dto';

@ApiTags('Service Gallery')
@Controller('api/admin/services/:serviceId/gallery')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth('JWT-auth')
export class ServiceGalleryController {
    constructor(private readonly galleryService: ServiceGalleryService) { }

    @Get()
    @ApiOperation({ summary: 'Get all images for a service' })
    @ApiResponse({ status: 200, description: 'List of service images with signed URLs' })
    async getImages(@Param('serviceId', ParseUUIDPipe) serviceId: string) {
        return this.galleryService.getImages(serviceId);
    }

    @Post()
    @ApiOperation({ summary: 'Add an image to the service gallery' })
    async addImage(
        @Param('serviceId', ParseUUIDPipe) serviceId: string,
        @Body() dto: AddImageDto,
    ) {
        return this.galleryService.addImage(serviceId, dto);
    }

    @Put(':imageId')
    @ApiOperation({ summary: 'Update image metadata (alt, caption)' })
    async updateImage(
        @Param('imageId', ParseUUIDPipe) imageId: string,
        @Body() dto: UpdateImageDto,
    ) {
        return this.galleryService.updateImage(imageId, dto);
    }

    @Delete(':imageId')
    @ApiOperation({ summary: 'Remove an image from the gallery' })
    async removeImage(@Param('imageId', ParseUUIDPipe) imageId: string) {
        return this.galleryService.removeImage(imageId);
    }

    @Put('reorder')
    @ApiOperation({ summary: 'Reorder gallery images' })
    async reorderImages(
        @Param('serviceId', ParseUUIDPipe) serviceId: string,
        @Body() dto: ReorderImagesDto,
    ) {
        return this.galleryService.reorderImages(serviceId, dto.orderedIds);
    }
}
