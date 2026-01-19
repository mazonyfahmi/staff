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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { BannersService } from './banners.service';
import { CreateBannerDto, UpdateBannerDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Banners')
@Controller('api')
export class BannersController {
    constructor(private readonly bannersService: BannersService) { }

    // ========== PUBLIC ENDPOINTS ==========

    @Get('banners')
    @ApiOperation({ summary: 'List active banners (public)' })
    @ApiResponse({ status: 200, description: 'List of active banners' })
    findAllActive() {
        return this.bannersService.findAllActive();
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/banners')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all banners (admin)' })
    @ApiResponse({ status: 200, description: 'List of all banners' })
    findAll() {
        return this.bannersService.findAll();
    }

    @Get('admin/banners/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get banner by ID (admin)' })
    findOne(@Param('id') id: string) {
        return this.bannersService.findOne(id);
    }

    @Post('admin/banners')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create banner (admin)' })
    @ApiResponse({ status: 201, description: 'Banner created' })
    create(@Request() req: any, @Body() dto: CreateBannerDto) {
        return this.bannersService.create(dto, req.user.id);
    }

    @Patch('admin/banners/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update banner (admin)' })
    update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateBannerDto) {
        return this.bannersService.update(id, dto, req.user.id);
    }

    @Delete('admin/banners/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete banner (admin)' })
    remove(@Request() req: any, @Param('id') id: string) {
        return this.bannersService.remove(id, req.user.id);
    }
}
