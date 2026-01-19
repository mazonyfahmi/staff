import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';
import { StorageScheduler } from './storage.scheduler';
import { LocalProvider, S3Provider } from './providers';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [ConfigModule, PrismaModule],
    controllers: [StorageController],
    providers: [StorageService, LocalProvider, S3Provider, StorageScheduler],
    exports: [StorageService],
})
export class StorageModule { }

