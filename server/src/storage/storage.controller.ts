import {
    Controller,
    Post,
    Get,
    Param,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    Res,
    NotFoundException,
    BadRequestException,
    Query,
} from '@nestjs/common';
import * as path from 'path';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody, ApiResponse } from '@nestjs/swagger';
import type { Response } from 'express';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

@ApiTags('Storage')
@Controller('api')
export class StorageController {
    constructor(private readonly storageService: StorageService) { }

    @Post('admin/upload')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @UseInterceptors(FileInterceptor('file'))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    @ApiOperation({ summary: 'Upload file (admin)' })
    @ApiResponse({ status: 201, description: 'File uploaded successfully' })
    @ApiResponse({ status: 400, description: 'Invalid file type or size' })
    async upload(@UploadedFile() file: Express.Multer.File) {
        if (!file) {
            throw new BadRequestException('No file provided');
        }

        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            throw new BadRequestException(
                `Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`,
            );
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new BadRequestException(`File too large. Max size: ${MAX_FILE_SIZE / 1024 / 1024}MB`);
        }

        return this.storageService.upload(file);
    }

    @Get('uploads/:key')
    @ApiOperation({ summary: 'Get uploaded file (public)' })
    @ApiResponse({ status: 200, description: 'File content' })
    @ApiResponse({ status: 404, description: 'File not found' })
    async getFile(
        @Param('key') key: string,
        @Query('expires') expires: string,
        @Query('signature') signature: string,
        @Res() res: Response,
    ) {
        if (!expires || !signature) {
            throw new BadRequestException('Missing signature parameters');
        }

        const filePath = this.storageService.verifyAndGetFilePath(
            key,
            parseInt(expires, 10),
            signature,
        );

        if (!filePath) {
            throw new NotFoundException('Invalid or expired signature');
        }

        // Set CORS headers to allow cross-origin image loading
        res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
        res.setHeader('Access-Control-Allow-Origin', '*');

        // Validate path to prevent directory traversal
        const baseDir = path.resolve(this.storageService.getUploadsDir());
        const resolvedPath = path.resolve(filePath);

        if (!resolvedPath.startsWith(baseDir)) {
            throw new BadRequestException('Invalid file path');
        }

        return res.sendFile(resolvedPath);
    }
}
