import { IsString, IsOptional, IsBoolean, IsArray, IsEnum, IsObject, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FieldType } from '@prisma/client';

// ============================================================
// VERSION DTOs
// ============================================================

export class CreateVersionDto {
    @ApiPropertyOptional({ description: 'Clone from published version' })
    @IsOptional()
    @IsBoolean()
    cloneFromPublished?: boolean;

    @ApiPropertyOptional({ description: 'Version notes' })
    @IsOptional()
    @IsString()
    notes?: string;
}

export class UpdateVersionDto {
    @ApiPropertyOptional({ description: 'Version notes' })
    @IsOptional()
    @IsString()
    notes?: string;
}

// ============================================================
// STEP DTOs
// ============================================================

export class CreateStepDto {
    @ApiProperty({ description: 'Step title' })
    @IsString()
    title: string;

    @ApiPropertyOptional({ description: 'Step title in Arabic' })
    @IsOptional()
    @IsString()
    titleAr?: string;

    @ApiPropertyOptional({ description: 'Step description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Visibility conditions (JSON)' })
    @IsOptional()
    @IsObject()
    visibility?: object;

    @ApiPropertyOptional({ description: 'Whether this is a payment step' })
    @IsOptional()
    @IsBoolean()
    isPaymentStep?: boolean;
}

export class UpdateStepDto {
    @ApiPropertyOptional({ description: 'Step title' })
    @IsOptional()
    @IsString()
    title?: string;

    @ApiPropertyOptional({ description: 'Step title in Arabic' })
    @IsOptional()
    @IsString()
    titleAr?: string;

    @ApiPropertyOptional({ description: 'Step description' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ description: 'Visibility conditions (JSON)' })
    @IsOptional()
    @IsObject()
    visibility?: object;

    @ApiPropertyOptional({ description: 'Whether this is a payment step' })
    @IsOptional()
    @IsBoolean()
    isPaymentStep?: boolean;
}

// ============================================================
// FIELD DTOs
// ============================================================

export class CreateFieldDto {
    @ApiProperty({ enum: FieldType, description: 'Field type' })
    @IsEnum(FieldType)
    type: FieldType;

    @ApiProperty({ description: 'Field key (snake_case)' })
    @IsString()
    @Matches(/^[a-z][a-z0-9_]*$/, { message: 'Key must be snake_case' })
    key: string;

    @ApiProperty({ description: 'Field label' })
    @IsString()
    label: string;

    @ApiPropertyOptional({ description: 'Field label in Arabic' })
    @IsOptional()
    @IsString()
    labelAr?: string;

    @ApiPropertyOptional({ description: 'Placeholder text' })
    @IsOptional()
    @IsString()
    placeholder?: string;

    @ApiPropertyOptional({ description: 'Whether the field is required' })
    @IsOptional()
    @IsBoolean()
    required?: boolean;

    @ApiPropertyOptional({ description: 'Help text' })
    @IsOptional()
    @IsString()
    helpText?: string;

    @ApiPropertyOptional({ description: 'Help text in Arabic' })
    @IsOptional()
    @IsString()
    helpTextAr?: string;

    @ApiPropertyOptional({ description: 'Default value (JSON)' })
    @IsOptional()
    defaultValue?: any;

    @ApiPropertyOptional({ description: 'Validation rules (JSON)' })
    @IsOptional()
    @IsObject()
    validation?: object;

    @ApiPropertyOptional({ description: 'Logic conditions (JSON)' })
    @IsOptional()
    @IsObject()
    logic?: object;
}

export class UpdateFieldDto {
    @ApiPropertyOptional({ enum: FieldType, description: 'Field type' })
    @IsOptional()
    @IsEnum(FieldType)
    type?: FieldType;

    @ApiPropertyOptional({ description: 'Field key (snake_case)' })
    @IsOptional()
    @IsString()
    @Matches(/^[a-z][a-z0-9_]*$/, { message: 'Key must be snake_case' })
    key?: string;

    @ApiPropertyOptional({ description: 'Field label' })
    @IsOptional()
    @IsString()
    label?: string;

    @ApiPropertyOptional({ description: 'Field label in Arabic' })
    @IsOptional()
    @IsString()
    labelAr?: string;

    @ApiPropertyOptional({ description: 'Placeholder text' })
    @IsOptional()
    @IsString()
    placeholder?: string;

    @ApiPropertyOptional({ description: 'Whether the field is required' })
    @IsOptional()
    @IsBoolean()
    required?: boolean;

    @ApiPropertyOptional({ description: 'Help text' })
    @IsOptional()
    @IsString()
    helpText?: string;

    @ApiPropertyOptional({ description: 'Help text in Arabic' })
    @IsOptional()
    @IsString()
    helpTextAr?: string;

    @ApiPropertyOptional({ description: 'Default value (JSON)' })
    @IsOptional()
    defaultValue?: any;

    @ApiPropertyOptional({ description: 'Validation rules (JSON)' })
    @IsOptional()
    @IsObject()
    validation?: object;

    @ApiPropertyOptional({ description: 'Logic conditions (JSON)' })
    @IsOptional()
    @IsObject()
    logic?: object;
}

// ============================================================
// OPTION DTOs
// ============================================================

export class CreateOptionDto {
    @ApiProperty({ description: 'Option label' })
    @IsString()
    label: string;

    @ApiPropertyOptional({ description: 'Option label in Arabic' })
    @IsOptional()
    @IsString()
    labelAr?: string;

    @ApiProperty({ description: 'Option value' })
    @IsString()
    value: string;
}

export class UpdateOptionDto {
    @ApiPropertyOptional({ description: 'Option label' })
    @IsOptional()
    @IsString()
    label?: string;

    @ApiPropertyOptional({ description: 'Option label in Arabic' })
    @IsOptional()
    @IsString()
    labelAr?: string;

    @ApiPropertyOptional({ description: 'Option value' })
    @IsOptional()
    @IsString()
    value?: string;
}

// ============================================================
// UTILITY DTOs
// ============================================================

export class ReorderItemsDto {
    @ApiProperty({ description: 'Ordered list of IDs' })
    @IsArray()
    @IsString({ each: true })
    orderedIds: string[];
}

// ============================================================
// GALLERY DTOs
// ============================================================

export class AddImageDto {
    @ApiProperty({ description: 'Image URL (from storage upload)' })
    @IsString()
    url: string;

    @ApiPropertyOptional({ description: 'Alt text for accessibility' })
    @IsOptional()
    @IsString()
    alt?: string;

    @ApiPropertyOptional({ description: 'Image caption' })
    @IsOptional()
    @IsString()
    caption?: string;
}

export class UpdateImageDto {
    @ApiPropertyOptional({ description: 'Alt text for accessibility' })
    @IsOptional()
    @IsString()
    alt?: string;

    @ApiPropertyOptional({ description: 'Image caption' })
    @IsOptional()
    @IsString()
    caption?: string;
}

export class ReorderImagesDto {
    @ApiProperty({ description: 'Ordered list of image IDs' })
    @IsArray()
    @IsString({ each: true })
    orderedIds: string[];
}
