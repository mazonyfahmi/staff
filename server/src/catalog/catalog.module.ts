import { Module } from '@nestjs/common';
import { BannersController } from './banners/banners.controller';
import { BannersService } from './banners/banners.service';
import { ServicesController } from './services/services.controller';
import { ServicesService } from './services/services.service';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';

@Module({
    imports: [PrismaModule, StorageModule],
    controllers: [BannersController, ServicesController],
    providers: [BannersService, ServicesService],
    exports: [BannersService, ServicesService],
})
export class CatalogModule { }
