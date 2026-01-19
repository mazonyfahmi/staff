import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ProfilesController } from './profiles/profiles.controller';
import { ProfilesService } from './profiles/profiles.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [OrdersController, ProfilesController],
    providers: [OrdersService, ProfilesService],
    exports: [OrdersService, ProfilesService],
})
export class OrdersModule { }
