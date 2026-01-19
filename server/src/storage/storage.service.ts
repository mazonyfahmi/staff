import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageProvider, UploadResult, LocalProvider, S3Provider } from './providers';

export type { UploadResult } from './providers';

/**
 * Storage Service - Facade for storage operations
 * Automatically selects provider based on STORAGE_TYPE env variable
 */
@Injectable()
export class StorageService implements OnModuleInit {
    private provider: StorageProvider;
    private storageType: string;

    constructor(
        private configService: ConfigService,
        private localProvider: LocalProvider,
        private s3Provider: S3Provider,
    ) {
        this.storageType = this.configService.get<string>('STORAGE_TYPE') || 'local';
    }

    onModuleInit() {
        // Select provider based on config
        if (this.storageType === 's3') {
            this.provider = this.s3Provider;
            console.log('📦 Storage: Using S3 provider');
        } else {
            this.provider = this.localProvider;
            console.log('📦 Storage: Using Local provider');
        }
    }

    async upload(file: Express.Multer.File): Promise<UploadResult & { url: string }> {
        const result = await this.provider.upload(file);
        const url = await this.provider.getSignedUrl(result.key);

        return {
            ...result,
            url,
        };
    }

    async getSignedUrl(key: string, expiresIn?: number, absolute?: boolean): Promise<string> {
        return this.provider.getSignedUrl(key, expiresIn, absolute);
    }

    async delete(key: string): Promise<void> {
        return this.provider.delete(key);
    }

    async exists(key: string): Promise<boolean> {
        return this.provider.exists(key);
    }

    /**
     * For local provider: verify signature and get file path
     * Used by controller to serve files with signature validation
     */
    verifyAndGetFilePath(key: string, expires: number, signature: string): string | null {
        if (this.storageType !== 'local') {
            return null; // S3 handles its own signed URLs
        }

        const local = this.provider as LocalProvider;
        if (!local.verifySignature(key, expires, signature)) {
            return null;
        }

        return local.getFilePath(key);
    }

    getStorageType(): string {
        return this.storageType;
    }

    getUploadsDir(): string {
        if (this.storageType === 'local') {
            return (this.provider as LocalProvider).getUploadsDir();
        }
        return '';
    }
}
