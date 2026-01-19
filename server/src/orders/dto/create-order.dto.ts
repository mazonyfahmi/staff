import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
    @ApiPropertyOptional({ description: 'Order notes from user' })
    @IsOptional()
    @IsString()
    notes?: string;
}
