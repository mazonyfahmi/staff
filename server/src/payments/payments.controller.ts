import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { UploadReceiptDto, RejectReceiptDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from '../admin/admin.guard';

@ApiTags('Payments')
@Controller('api')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    // ========== USER ENDPOINTS ==========

    @Post('orders/:orderId/receipts')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Upload payment receipt' })
    @ApiResponse({ status: 201, description: 'Receipt uploaded' })
    @ApiResponse({ status: 400, description: 'Cannot upload receipt for this order' })
    uploadReceipt(
        @Request() req: any,
        @Param('orderId') orderId: string,
        @Body() dto: UploadReceiptDto,
    ) {
        return this.paymentsService.uploadReceipt(orderId, req.user.id, dto);
    }

    @Get('orders/:orderId/receipts')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order payment receipts' })
    @ApiResponse({ status: 200, description: 'Order receipts' })
    getOrderReceipts(@Request() req: any, @Param('orderId') orderId: string) {
        return this.paymentsService.getOrderReceipts(orderId, req.user.id);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/payments')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all payment receipts (admin)' })
    @ApiResponse({ status: 200, description: 'All receipts' })
    getAllPayments() {
        return this.paymentsService.getAllReceipts();
    }

    @Get('admin/payments/pending')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List pending payment receipts (admin)' })
    @ApiResponse({ status: 200, description: 'Pending receipts' })
    getPendingReceipts() {
        return this.paymentsService.getPendingReceipts();
    }

    @Get('admin/payments/expiring')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List orders with payment expiring soon (admin)' })
    @ApiResponse({ status: 200, description: 'Expiring orders' })
    getExpiringOrders() {
        return this.paymentsService.getExpiringOrders();
    }

    @Post('admin/payments/:id/approve')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Approve payment receipt (admin)' })
    @ApiResponse({ status: 200, description: 'Receipt approved' })
    approveReceipt(@Request() req: any, @Param('id') id: string) {
        return this.paymentsService.approveReceipt(id, req.user.id);
    }

    @Post('admin/payments/:id/reject')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Reject payment receipt (admin)' })
    @ApiResponse({ status: 200, description: 'Receipt rejected' })
    rejectReceipt(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: RejectReceiptDto,
    ) {
        return this.paymentsService.rejectReceipt(id, req.user.id, dto);
    }
}
