import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
    S3Client,
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand,
    HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import { StorageProvider, UploadResult } from './storage-provider.interface';

/**
 * S3-compatible storage provider
 * Works with AWS S3, MinIO, Wasabi, etc.
 */
@Injectable()
export class S3Provider implements StorageProvider {
    private s3: S3Client;
    private bucket: string;

    constructor(private configService: ConfigService) {
        this.s3 = new S3Client({
            endpoint: this.configService.get<string>('S3_ENDPOINT'),
            region: this.configService.get<string>('S3_REGION') || 'us-east-1',
            credentials: {
                accessKeyId: this.configService.get<string>('S3_ACCESS_KEY') || '',
                secretAccessKey: this.configService.get<string>('S3_SECRET_KEY') || '',
            },
            forcePathStyle: true, // Required for MinIO
        });
        this.bucket = this.configService.get<string>('S3_BUCKET') || 'sawa-uploads';
    }

    async upload(file: Express.Multer.File): Promise<UploadResult> {
        const ext = path.extname(file.originalname);
        const key = `${uuidv4()}${ext}`;

        await this.s3.send(
            new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: file.buffer,
                ContentType: file.mimetype,
            }),
        );

        return {
            key,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
        };
    }

    async getSignedUrl(key: string, expiresIn = 3600, absolute?: boolean): Promise<string> {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        return getSignedUrl(this.s3, command, { expiresIn });
    }

    async delete(key: string): Promise<void> {
        await this.s3.send(
            new DeleteObjectCommand({
                Bucket: this.bucket,
                Key: key,
            }),
        );
    }

    async exists(key: string): Promise<boolean> {
        try {
            await this.s3.send(
                new HeadObjectCommand({
                    Bucket: this.bucket,
                    Key: key,
                }),
            );
            return true;
        } catch {
            return false;
        }
    }
}
