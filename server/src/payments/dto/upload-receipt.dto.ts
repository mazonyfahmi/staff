import { IsUrl, IsString, IsNumber, IsOptional, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UploadReceiptDto {
    @ApiProperty({ description: 'URL of the receipt image' })
    @IsUrl()
    imageUrl: string;

    @ApiPropertyOptional({ description: 'Bank name' })
    @IsOptional()
    @IsString()
    bankName?: string;

    @ApiProperty({ description: 'Amount transferred', example: 1500.00 })
    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0)
    @Type(() => Number)
    amount: number;
}
