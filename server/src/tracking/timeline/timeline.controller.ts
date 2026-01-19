import {
    Controller,
    Get,
    Post,
    Patch,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { TimelineService } from './timeline.service';
import { UpdateStepStatusDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Order Timeline')
@Controller('api')
export class TimelineController {
    constructor(private readonly timelineService: TimelineService) { }

    // ========== USER ENDPOINTS ==========

    @Get('orders/:orderId/timeline')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order tracking timeline' })
    @ApiResponse({ status: 200, description: 'Order timeline' })
    getOrderTimeline(@Request() req: any, @Param('orderId') orderId: string) {
        return this.timelineService.getOrderTimeline(orderId, req.user.id);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/orders/:orderId/timeline')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order timeline (admin)' })
    @ApiResponse({ status: 200, description: 'Order timeline' })
    getOrderTimelineAdmin(@Param('orderId') orderId: string) {
        return this.timelineService.getOrderTimeline(orderId);
    }

    @Post('admin/orders/:orderId/steps/:stepId/complete')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Mark step as complete' })
    @ApiResponse({ status: 200, description: 'Step completed' })
    completeStep(
        @Param('orderId') orderId: string,
        @Param('stepId') stepId: string,
    ) {
        return this.timelineService.completeStep(orderId, stepId);
    }

    @Post('admin/orders/:orderId/steps/:stepId/skip')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Skip step' })
    @ApiResponse({ status: 200, description: 'Step skipped' })
    skipStep(
        @Param('orderId') orderId: string,
        @Param('stepId') stepId: string,
    ) {
        return this.timelineService.skipStep(orderId, stepId);
    }

    @Patch('admin/orders/:orderId/steps/:stepId')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update step notes' })
    @ApiResponse({ status: 200, description: 'Step updated' })
    updateStep(
        @Param('orderId') orderId: string,
        @Param('stepId') stepId: string,
        @Body() dto: UpdateStepStatusDto,
    ) {
        return this.timelineService.updateStep(orderId, stepId, dto);
    }
}
