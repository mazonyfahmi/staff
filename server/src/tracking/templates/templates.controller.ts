import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto, UpdateTemplateDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';
import { TemplateStatus } from '@prisma/client';

@ApiTags('Tracking Templates')
@Controller('api/admin/tracking/templates')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth('JWT-auth')
export class TemplatesController {
    constructor(private readonly templatesService: TemplatesService) { }

    @Get()
    @ApiOperation({ summary: 'List all tracking templates' })
    @ApiQuery({ name: 'status', required: false, enum: TemplateStatus })
    @ApiResponse({ status: 200, description: 'Templates list' })
    findAll(@Query('status') status?: TemplateStatus) {
        return this.templatesService.findAll(status);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get template by ID' })
    @ApiResponse({ status: 200, description: 'Template details' })
    findOne(@Param('id') id: string) {
        return this.templatesService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Create new tracking template' })
    @ApiResponse({ status: 201, description: 'Template created' })
    create(@Body() dto: CreateTemplateDto) {
        return this.templatesService.create(dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update template (creates new version if published)' })
    @ApiResponse({ status: 200, description: 'Template updated' })
    update(@Param('id') id: string, @Body() dto: UpdateTemplateDto) {
        return this.templatesService.update(id, dto);
    }

    @Post(':id/publish')
    @ApiOperation({ summary: 'Publish template' })
    @ApiResponse({ status: 200, description: 'Template published' })
    publish(@Param('id') id: string) {
        return this.templatesService.publish(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Archive template' })
    @ApiResponse({ status: 200, description: 'Template archived' })
    archive(@Param('id') id: string) {
        return this.templatesService.archive(id);
    }
}
