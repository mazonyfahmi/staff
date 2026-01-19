import { IsString, IsOptional, IsUrl, IsBoolean, IsInt, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateServiceDto {
    @ApiProperty({ description: 'Service name' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ description: 'Service name in Arabic' })
    @IsOptional()
    @IsString()
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Service description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Service description in Arabic' })
    @IsOptional()
    @IsString()
    descriptionAr?: string;

    @ApiPropertyOptional({ description: 'URL of the service icon' })
    @IsOptional()
    @IsString()
    iconUrl?: string;

    @ApiProperty({ description: 'Service price', example: 99.99 })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Type(() => Number)
    price: number;

    @ApiPropertyOptional({ description: 'Whether service is active', default: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ description: 'Display order', default: 0 })
    @IsOptional()
    @IsInt()
    @Min(0)
    order?: number;

    @ApiPropertyOptional({
        description: 'Service type',
        enum: ['UMRAH_VISA', 'UMRAH_PACKAGE', 'TOURIST_VISA'],
        default: 'UMRAH_VISA'
    })
    @IsOptional()
    @IsString()
    serviceType?: string;

    @ApiPropertyOptional({ description: 'Requirements description' })
    @IsOptional()
    @IsString()
    requirements?: string;

    @ApiPropertyOptional({ description: 'Requirements description in Arabic' })
    @IsOptional()
    @IsString()
    requirementsAr?: string;

    // Bank Account Info
    @ApiPropertyOptional({ description: 'Bank Name' })
    @IsOptional()
    @IsString()
    bankName?: string;

    @ApiPropertyOptional({ description: 'Bank Account Name' })
    @IsOptional()
    @IsString()
    bankAccountName?: string;

    @ApiPropertyOptional({ description: 'Bank Account Number' })
    @IsOptional()
    @IsString()
    bankAccountNumber?: string;

    @ApiPropertyOptional({ description: 'Bank Branch' })
    @IsOptional()
    @IsString()
    bankBranch?: string;
}
