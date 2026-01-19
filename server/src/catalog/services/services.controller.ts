import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
    Query,
} from '@nestjs/common';
import { ServiceType } from '@prisma/client';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Services')
@Controller('api')
export class ServicesController {
    constructor(private readonly servicesService: ServicesService) { }

    // ========== PUBLIC ENDPOINTS ==========

    @Get('services')
    @ApiOperation({ summary: 'List active services (public)' })
    @ApiResponse({ status: 200, description: 'List of active services' })
    findAllActive(@Query('type') type?: ServiceType) {
        return this.servicesService.findAllActive(type);
    }

    @Get('services/:id')
    @ApiOperation({ summary: 'Get service by ID (public)' })
    @ApiResponse({ status: 200, description: 'Service details' })
    @ApiResponse({ status: 404, description: 'Service not found' })
    findOne(@Param('id') id: string) {
        return this.servicesService.findOne(id);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/services')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all services (admin)' })
    @ApiResponse({ status: 200, description: 'List of all services' })
    findAll() {
        return this.servicesService.findAll();
    }

    @Get('admin/services/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get service by ID (admin)' })
    findOneAdmin(@Param('id') id: string) {
        return this.servicesService.findOne(id);
    }

    @Post('admin/services')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create service (admin)' })
    @ApiResponse({ status: 201, description: 'Service created' })
    create(@Request() req: any, @Body() dto: CreateServiceDto) {
        return this.servicesService.create(dto, req.user.id);
    }

    @Patch('admin/services/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update service (admin)' })
    update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateServiceDto) {
        return this.servicesService.update(id, dto, req.user.id);
    }

    @Delete('admin/services/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete service (admin)' })
    remove(@Request() req: any, @Param('id') id: string) {
        return this.servicesService.remove(id, req.user.id);
    }
}
