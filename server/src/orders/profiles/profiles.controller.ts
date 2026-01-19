import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ProfilesService } from './profiles.service';
import { UpdateProfileDto } from '../dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Profile')
@Controller('api')
export class ProfilesController {
    constructor(private readonly profilesService: ProfilesService) { }

    // ========== USER ENDPOINTS ==========

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({ status: 200, description: 'User profile' })
    getProfile(@Request() req: any) {
        return this.profilesService.findByUserId(req.user.id);
    }

    @Put('profile')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update current user profile' })
    @ApiResponse({ status: 200, description: 'Profile updated' })
    updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
        return this.profilesService.update(req.user.id, dto);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/profiles')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all user profiles (admin)' })
    @ApiResponse({ status: 200, description: 'All user profiles' })
    findAll() {
        return this.profilesService.findAll();
    }
}
