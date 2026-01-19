import { Module } from '@nestjs/common';
import { TemplatesController } from './templates/templates.controller';
import { TemplatesService } from './templates/templates.service';
import { TimelineController } from './timeline/timeline.controller';
import { TimelineService } from './timeline/timeline.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [TemplatesController, TimelineController],
    providers: [TemplatesService, TimelineService],
    exports: [TemplatesService, TimelineService],
})
export class TrackingModule { }
