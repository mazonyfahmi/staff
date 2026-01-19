import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderDto, AddOrderItemDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';
import { OrderStatus } from '@prisma/client';

@ApiTags('Orders')
@Controller('api')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    // ========== USER ENDPOINTS ==========

    @Post('orders')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new draft order' })
    @ApiResponse({ status: 201, description: 'Order created' })
    create(@Request() req: any, @Body() dto: CreateOrderDto) {
        return this.ordersService.create(req.user.id, dto);
    }

    @Get('orders')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List user orders' })
    @ApiResponse({ status: 200, description: 'User orders' })
    findAll(@Request() req: any) {
        return this.ordersService.findAllByUser(req.user.id);
    }

    @Get('orders/:id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order details' })
    @ApiResponse({ status: 200, description: 'Order details' })
    @ApiResponse({ status: 404, description: 'Order not found' })
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.ordersService.findOne(id, req.user.id);
    }

    @Patch('orders/:id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update draft order' })
    @ApiResponse({ status: 200, description: 'Order updated' })
    update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateOrderDto) {
        return this.ordersService.update(id, req.user.id, dto);
    }

    @Post('orders/:id/items')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Add item to order' })
    @ApiResponse({ status: 201, description: 'Item added' })
    addItem(@Request() req: any, @Param('id') id: string, @Body() dto: AddOrderItemDto) {
        return this.ordersService.addItem(id, req.user.id, dto);
    }

    @Delete('orders/:id/items/:itemId')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Remove item from order' })
    @ApiResponse({ status: 200, description: 'Item removed' })
    removeItem(
        @Request() req: any,
        @Param('id') id: string,
        @Param('itemId') itemId: string,
    ) {
        return this.ordersService.removeItem(id, itemId, req.user.id);
    }

    @Post('orders/:id/submit')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Submit order for processing' })
    @ApiResponse({ status: 200, description: 'Order submitted' })
    submit(@Request() req: any, @Param('id') id: string) {
        return this.ordersService.submit(id, req.user.id);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/orders')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all orders (admin)' })
    @ApiQuery({ name: 'status', required: false, enum: OrderStatus })
    @ApiResponse({ status: 200, description: 'All orders' })
    findAllAdmin(@Query('status') status?: OrderStatus) {
        return this.ordersService.findAll(status);
    }

    @Get('admin/orders/:id')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order details (admin)' })
    @ApiResponse({ status: 200, description: 'Order details' })
    findOneAdmin(@Param('id') id: string) {
        return this.ordersService.findOneAdmin(id);
    }
}
