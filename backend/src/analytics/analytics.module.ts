import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsSnapshot, AnalyticsSnapshotSchema } from './schemas/analytics.schema';
import { UsersModule } from '../users/users.module';
import { ChatModule } from '../chat/chat.module';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: AnalyticsSnapshot.name, schema: AnalyticsSnapshotSchema },
        ]),
        ScheduleModule.forRoot(),
        EventEmitterModule.forRoot(),
        UsersModule,
        ChatModule,
    ],
    controllers: [AnalyticsController],
    providers: [AnalyticsService],
    exports: [AnalyticsService],
})
export class AnalyticsModule { }