import { Module } from '@nestjs/common';
import { DocumentTypesController } from './document-types/document-types.controller';
import { DocumentTypesService } from './document-types/document-types.service';
import { OrderDocumentsController } from './order-documents/order-documents.controller';
import { OrderDocumentsService } from './order-documents/order-documents.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [DocumentTypesController, OrderDocumentsController],
    providers: [DocumentTypesService, OrderDocumentsService],
    exports: [DocumentTypesService, OrderDocumentsService],
})
export class DocumentsModule { }
