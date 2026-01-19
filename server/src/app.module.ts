import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { AdminModule } from './admin/admin.module';
import { SettingsModule } from './settings/settings.module';
import { CatalogModule } from './catalog/catalog.module';
import { StorageModule } from './storage/storage.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { TrackingModule } from './tracking/tracking.module';
import { DocumentsModule } from './documents/documents.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AuditModule } from './audit/audit.module';
import { ChatModule } from './chat/chat.module';
import { EmailModule } from './email/email.module';
import { FormBuilderModule } from './form-builder/form-builder.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    HealthModule,
    AdminModule,
    SettingsModule,
    CatalogModule,
    StorageModule,
    OrdersModule,
    PaymentsModule,
    TrackingModule,
    DocumentsModule,
    NotificationsModule,
    AuditModule,
    ChatModule,
    EmailModule,
    FormBuilderModule,
  ],
})
export class AppModule { }

