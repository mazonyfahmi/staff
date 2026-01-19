import { IsOptional, IsString, IsDateString, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
    @ApiPropertyOptional({ description: 'Phone number' })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional({ description: 'Full name in English' })
    @IsOptional()
    @IsString()
    fullName?: string;

    @ApiPropertyOptional({ description: 'Full name in Arabic' })
    @IsOptional()
    @IsString()
    fullNameAr?: string;

    @ApiPropertyOptional({ description: 'Nationality (country code)' })
    @IsOptional()
    @IsString()
    nationality?: string;

    @ApiPropertyOptional({ description: 'Date of birth (ISO format)' })
    @IsOptional()
    @IsDateString()
    dateOfBirth?: string;

    @ApiPropertyOptional({ description: 'Passport number' })
    @IsOptional()
    @IsString()
    passportNo?: string;

    @ApiPropertyOptional({ description: 'Passport expiry date (ISO format)' })
    @IsOptional()
    @IsDateString()
    passportExpiry?: string;
}
