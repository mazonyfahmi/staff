import { IsUrl, IsString, IsOptional, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UploadDocumentDto {
    @ApiProperty({ description: 'File URL (from storage)' })
    @IsUrl()
    fileUrl: string;

    @ApiPropertyOptional({ description: 'Original file name' })
    @IsOptional()
    @IsString()
    fileName?: string;

    @ApiPropertyOptional({ description: 'File MIME type' })
    @IsOptional()
    @IsString()
    mimeType?: string;

    @ApiPropertyOptional({ description: 'File size in bytes' })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Type(() => Number)
    fileSize?: number;
}

export class RejectDocumentDto {
    @ApiProperty({ description: 'Reason for rejection' })
    @IsString()
    reason: string;
}
