import { IsString, IsOptional, IsArray, IsInt, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateDocumentTypeDto {
    @ApiProperty({ description: 'Document type name (unique)' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ description: 'Document type name in Arabic' })
    @IsOptional()
    @IsString()
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Description in Arabic' })
    @IsOptional()
    @IsString()
    descriptionAr?: string;

    @ApiPropertyOptional({
        description: 'Allowed MIME types',
        default: ['image/jpeg', 'image/png', 'application/pdf'],
    })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    allowedMimeTypes?: string[];

    @ApiPropertyOptional({ description: 'Max file size in bytes', default: 5242880 })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Type(() => Number)
    maxSizeBytes?: number;

    @ApiPropertyOptional({ description: 'Display order', default: 0 })
    @IsOptional()
    @IsInt()
    @Min(0)
    @Type(() => Number)
    order?: number;
}
