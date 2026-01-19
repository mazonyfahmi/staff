import { IsString, IsOptional, IsUrl, IsBoolean, IsInt, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBannerDto {
    @ApiProperty({ description: 'Banner title' })
    @IsString()
    title: string;

    @ApiPropertyOptional({ description: 'Banner title in Arabic' })
    @IsOptional()
    @IsString()
    titleAr?: string;

    @ApiProperty({ description: 'URL of the banner image' })
    @IsString()
    imageUrl: string;

    @ApiPropertyOptional({ description: 'Link URL when banner is clicked' })
    @IsOptional()
    @IsString()
    linkUrl?: string;

    @ApiPropertyOptional({ description: 'Whether banner is active', default: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ description: 'Display order', default: 0 })
    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;
}
