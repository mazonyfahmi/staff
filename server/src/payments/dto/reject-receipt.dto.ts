import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RejectReceiptDto {
    @ApiProperty({ description: 'Reason for rejection' })
    @IsString()
    reason: string;
}
