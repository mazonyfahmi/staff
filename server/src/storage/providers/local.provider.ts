import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { StorageProvider, UploadResult } from './storage-provider.interface';

/**
 * Local filesystem storage provider
 * For development and simple deployments
 */
@Injectable()
export class LocalProvider implements StorageProvider {
    private storagePath: string;
    private signedUrlSecret: string;
    private baseUrl: string;

    constructor(private configService: ConfigService) {
        this.storagePath = path.resolve(this.configService.get<string>('LOCAL_STORAGE_PATH') || './uploads');
        this.signedUrlSecret = this.configService.get<string>('SIGNED_URL_SECRET') || 'default-secret-change-me';
        this.baseUrl = this.configService.get<string>('API_BASE_URL') || 'http://localhost:3001';

        // Ensure directory exists
        if (!fs.existsSync(this.storagePath)) {
            fs.mkdirSync(this.storagePath, { recursive: true });
        }
    }

    async upload(file: Express.Multer.File): Promise<UploadResult> {
        const ext = path.extname(file.originalname);
        const key = `${uuidv4()}${ext}`;
        const filePath = path.join(this.storagePath, key);

        await fs.promises.writeFile(filePath, file.buffer);

        return {
            key,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
        };
    }

    async getSignedUrl(key: string, expiresIn = 3600, absolute = true): Promise<string> {
        const expires = Math.floor(Date.now() / 1000) + expiresIn;
        const signature = this.generateSignature(key, expires);
        const path = `/api/uploads/${key}?expires=${expires}&signature=${signature}`;

        return absolute ? `${this.baseUrl}${path}` : path;
    }

    async delete(key: string): Promise<void> {
        const filePath = path.join(this.storagePath, key);
        if (await this.exists(key)) {
            await fs.promises.unlink(filePath);
        }
    }

    async exists(key: string): Promise<boolean> {
        const filePath = path.join(this.storagePath, key);
        return fs.existsSync(filePath);
    }

    /**
     * Verify a signed URL signature
     */
    verifySignature(key: string, expires: number, signature: string): boolean {
        if (expires < Math.floor(Date.now() / 1000)) {
            return false; // Expired
        }
        const expectedSignature = this.generateSignature(key, expires);
        return signature === expectedSignature;
    }

    /**
     * Get the local file path for serving
     */
    getFilePath(key: string): string {
        return path.join(this.storagePath, key);
    }

    getUploadsDir(): string {
        return this.storagePath;
    }

    private generateSignature(key: string, expires: number): string {
        const data = `${key}:${expires}:${this.signedUrlSecret}`;
        return crypto.createHash('sha256').update(data).digest('hex').substring(0, 32);
    }
}
