// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BullModule } from '@nestjs/bull';

// Módulos principales
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ChatModule } from './chat/chat.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SocketModule } from './socket/socket.module';
import { ContentModule } from './content/content.module';
import { NotificationsModule } from './notifications/notifications.module';

// Schemas
import { User, UserSchema } from './users/schemas/user.schema';
import { ChatMessage, ChatMessageSchema } from './chat/schemas/chat-message.schema';
import { ChatSession, ChatSessionSchema } from './chat/schemas/chat-session.schema';
import { AnalyticsSnapshot, AnalyticsSnapshotSchema } from './analytics/schemas/analytics.schema';
import { Notification, NotificationSchema } from './notifications/schemas/notification.schema';
import { ContentItem, ContentItemSchema } from './content/schemas/content.schema';

@Module({
  imports: [
    // Configuración
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Base de datos
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/emocare', {
      autoIndex: true,
      autoCreate: true,
    }),

    // Schemas globales
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: ChatMessage.name, schema: ChatMessageSchema },
      { name: ChatSession.name, schema: ChatSessionSchema },
      { name: AnalyticsSnapshot.name, schema: AnalyticsSnapshotSchema },
      { name: Notification.name, schema: NotificationSchema },
      { name: ContentItem.name, schema: ContentItemSchema },
    ]),

    // Módulos de funcionalidad
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),

    // Módulos de negocio
    SocketModule,
    AuthModule,
    UsersModule,
    ChatModule,
    AnalyticsModule,
    ContentModule,
    NotificationsModule,
  ],
})
export class AppModule { }