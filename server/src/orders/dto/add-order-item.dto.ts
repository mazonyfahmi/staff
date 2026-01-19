import { IsUUID, IsInt, Min, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class AddOrderItemDto {
    @ApiProperty({ description: 'Service ID to add' })
    @IsUUID()
    serviceId: string;

    @ApiPropertyOptional({ description: 'Quantity', default: 1 })
    @IsOptional()
    @IsInt()
    @Min(1)
    @Type(() => Number)
    quantity?: number;
}
