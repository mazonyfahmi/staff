import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateStepStatusDto {
    @ApiPropertyOptional({ description: 'Step notes' })
    @IsOptional()
    @IsString()
    notes?: string;
}
