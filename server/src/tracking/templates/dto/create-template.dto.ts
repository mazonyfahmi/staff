import { IsString, IsOptional, IsUUID, IsArray, ValidateNested, IsInt, IsBoolean, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateStepDto {
    @ApiProperty({ description: 'Step name' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ description: 'Step name in Arabic' })
    @IsOptional()
    @IsString()
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Step description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Step description in Arabic' })
    @IsOptional()
    @IsString()
    descriptionAr?: string;

    @ApiProperty({ description: 'Step order' })
    @IsInt()
    @Min(0)
    order: number;

    @ApiPropertyOptional({ description: 'Estimated hours' })
    @IsOptional()
    @IsInt()
    @Min(0)
    estimatedHours?: number;

    @ApiPropertyOptional({ description: 'Is mandatory', default: true })
    @IsOptional()
    @IsBoolean()
    isMandatory?: boolean;
}

export class CreateTemplateDto {
    @ApiProperty({ description: 'Template name' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ description: 'Template name in Arabic' })
    @IsOptional()
    @IsString()
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Template description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Service ID (optional)' })
    @IsOptional()
    @IsUUID()
    serviceId?: string;

    @ApiProperty({ description: 'Template steps', type: [CreateStepDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateStepDto)
    steps: CreateStepDto[];
}
