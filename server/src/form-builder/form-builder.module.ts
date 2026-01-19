import { Module } from '@nestjs/common';
import { FormBuilderController, PublicFormController } from './form-builder.controller';
import { FormBuilderService } from './form-builder.service';
import { ServiceGalleryController } from './service-gallery.controller';
import { ServiceGalleryService } from './service-gallery.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';
import { StorageModule } from '../storage/storage.module';

@Module({
    imports: [PrismaModule, AuditModule, StorageModule],
    controllers: [FormBuilderController, PublicFormController, ServiceGalleryController],
    providers: [FormBuilderService, ServiceGalleryService],
    exports: [FormBuilderService, ServiceGalleryService],
})
export class FormBuilderModule { }
