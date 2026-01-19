import { IsString, IsNotEmpty, IsOptional, MinLength, IsEnum, IsUUID } from 'class-validator';

export class CreateTicketDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    subject: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    message: string;
}

export class SendMessageDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    content: string;
}

// Admin can start a conversation with any user
export class AdminCreateTicketDto {
    @IsUUID()
    @IsNotEmpty()
    userId: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    subject: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(1)
    message: string;
}

// Admin can update ticket status and add notes
export class UpdateTicketDto {
    @IsOptional()
    @IsString()
    status?: 'OPEN' | 'CLOSED' | 'RESOLVED';

    @IsOptional()
    @IsString()
    adminNotes?: string;

    @IsOptional()
    @IsString()
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

    @IsOptional()
    @IsString()
    category?: string;
}

// Admin can assign ticket to another admin
export class AssignTicketDto {
    @IsOptional()
    @IsUUID()
    assignedTo?: string;
}
