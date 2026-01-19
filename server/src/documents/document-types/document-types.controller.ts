import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { DocumentTypesService } from './document-types.service';
import { CreateDocumentTypeDto, UpdateDocumentTypeDto } from './dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { AdminGuard } from '../../admin/admin.guard';

@ApiTags('Document Types')
@Controller('api/admin/document-types')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth('JWT-auth')
export class DocumentTypesController {
    constructor(private readonly docTypesService: DocumentTypesService) { }

    @Get()
    @ApiOperation({ summary: 'List all document types' })
    @ApiResponse({ status: 200, description: 'Document types list' })
    findAll() {
        return this.docTypesService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get document type by ID' })
    @ApiResponse({ status: 200, description: 'Document type details' })
    findOne(@Param('id') id: string) {
        return this.docTypesService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Create document type' })
    @ApiResponse({ status: 201, description: 'Document type created' })
    create(@Body() dto: CreateDocumentTypeDto) {
        return this.docTypesService.create(dto);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update document type' })
    @ApiResponse({ status: 200, description: 'Document type updated' })
    update(@Param('id') id: string, @Body() dto: UpdateDocumentTypeDto) {
        return this.docTypesService.update(id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete document type' })
    @ApiResponse({ status: 200, description: 'Document type deleted' })
    remove(@Param('id') id: string) {
        return this.docTypesService.remove(id);
    }
}
