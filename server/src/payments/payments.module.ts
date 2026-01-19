import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { PaymentsScheduler } from './payments.scheduler';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule, ScheduleModule.forRoot()],
    controllers: [PaymentsController],
    providers: [PaymentsService, PaymentsScheduler],
    exports: [PaymentsService],
})
export class PaymentsModule { }
