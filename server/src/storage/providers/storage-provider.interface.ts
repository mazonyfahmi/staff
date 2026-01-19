/**
 * Storage Provider Interface
 * Abstracts storage operations to support multiple backends (Local, S3, MinIO)
 */
export interface UploadResult {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
}

export interface StorageProvider {
    /**
     * Upload a file to storage
     */
    upload(file: Express.Multer.File): Promise<UploadResult>;

    /**
     * Get a signed/temporary URL for secure file access
     * @param key - The file key/path
     * @param expiresIn - Expiration time in seconds (default: 3600)
     */
    getSignedUrl(key: string, expiresIn?: number, absolute?: boolean): Promise<string>;

    /**
     * Delete a file from storage
     */
    delete(key: string): Promise<void>;

    /**
     * Check if a file exists
     */
    exists(key: string): Promise<boolean>;
}
