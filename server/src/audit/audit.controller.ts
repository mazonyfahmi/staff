import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';

@ApiTags('Audit Logs')
@Controller('api/admin/audit-logs')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth('JWT-auth')
export class AuditController {
    constructor(private readonly auditService: AuditService) { }

    @Get()
    @ApiOperation({ summary: 'List audit logs' })
    @ApiQuery({ name: 'entityType', required: false, type: String })
    @ApiQuery({ name: 'entityId', required: false, type: String })
    @ApiQuery({ name: 'action', required: false, type: String })
    @ApiQuery({ name: 'userId', required: false, type: String })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({ status: 200, description: 'Audit logs list' })
    findAll(
        @Query('entityType') entityType?: string,
        @Query('entityId') entityId?: string,
        @Query('action') action?: string,
        @Query('userId') userId?: string,
        @Query('limit') limit?: number,
    ) {
        return this.auditService.findAll({
            entityType,
            entityId,
            action,
            userId,
            limit: limit ? parseInt(String(limit), 10) : undefined,
        });
    }
}
