import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { OrderDocumentsService } from './order-documents.service';
import { UploadDocumentDto, RejectDocumentDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Order Documents')
@Controller('api')
export class OrderDocumentsController {
    constructor(private readonly orderDocsService: OrderDocumentsService) { }

    // ========== USER ENDPOINTS ==========

    @Get('orders/:orderId/documents')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List order documents' })
    @ApiResponse({ status: 200, description: 'Order documents' })
    getOrderDocuments(@Request() req: any, @Param('orderId') orderId: string) {
        return this.orderDocsService.getOrderDocuments(orderId, req.user.id);
    }

    @Post('orders/:orderId/documents/:typeId')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Upload document for order' })
    @ApiResponse({ status: 201, description: 'Document uploaded' })
    uploadDocument(
        @Request() req: any,
        @Param('orderId') orderId: string,
        @Param('typeId') typeId: string,
        @Body() dto: UploadDocumentDto,
    ) {
        return this.orderDocsService.uploadDocument(orderId, typeId, req.user.id, dto);
    }

    @Delete('orders/:orderId/documents/:docId')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Remove document from order' })
    @ApiResponse({ status: 200, description: 'Document removed' })
    removeDocument(
        @Request() req: any,
        @Param('orderId') orderId: string,
        @Param('docId') docId: string,
    ) {
        return this.orderDocsService.removeDocument(orderId, docId, req.user.id);
    }

    // ========== ADMIN ENDPOINTS ==========

    @Get('admin/documents')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List all order documents (admin)' })
    @ApiResponse({ status: 200, description: 'All documents' })
    getAllDocuments() {
        return this.orderDocsService.getAllDocuments();
    }

    @Get('admin/documents/pending')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'List pending document reviews' })
    @ApiResponse({ status: 200, description: 'Pending documents' })
    getPendingDocuments() {
        return this.orderDocsService.getPendingDocuments();
    }

    @Post('admin/documents/:id/approve')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Approve document' })
    @ApiResponse({ status: 200, description: 'Document approved' })
    approveDocument(@Request() req: any, @Param('id') id: string) {
        return this.orderDocsService.approveDocument(id, req.user.id);
    }

    @Post('admin/documents/:id/reject')
    @UseGuards(JwtAuthGuard, AdminGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Reject document' })
    @ApiResponse({ status: 200, description: 'Document rejected' })
    rejectDocument(
        @Request() req: any,
        @Param('id') id: string,
        @Body() dto: RejectDocumentDto,
    ) {
        return this.orderDocsService.rejectDocument(id, req.user.id, dto);
    }
}
