// backend/src/notifications/notifications.service.ts
import {
    Injectable,
    Logger,
    NotFoundException,
    BadRequestException,
    InternalServerErrorException
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as webpush from 'web-push';
import * as nodemailer from 'nodemailer';
import * as twilio from 'twilio';
import { v4 as uuidv4 } from 'uuid';
import { Cron, CronExpression } from '@nestjs/schedule';
import { BullQueue, InjectQueue, Process } from '@nestjs/bull';

import { UsersService } from '../users/users.service';
import {
    Notification,
    NotificationSchema,
    NotificationType,
    NotificationPriority,
    NotificationChannel,
    NotificationStatus,
    DeliveryStatus
} from './schemas/notification.schema';

interface SendNotificationOptions {
    userId: string | string[];
    type: NotificationType;
    title: string;
    message: string;
    data?: any;
    priority?: NotificationPriority;
    channels?: NotificationChannel[];
    scheduledFor?: Date;
    ttl?: number; // Time to live in seconds
    badge?: number;
    sound?: string;
    imageUrl?: string;
    deepLink?: string;
    category?: string;
    threadId?: string;
    requireInteraction?: boolean;
    silent?: boolean;
    vibrate?: number[];
}

interface PushSubscription {
    endpoint: string;
    keys: {
        p256dh: string;
        auth: string;
    };
}

interface NotificationMetrics {
    totalSent: number;
    totalDelivered: number;
    byType: Record<NotificationType, number>;
    byChannel: Record<NotificationChannel, number>;
    byPriority: Record<NotificationPriority, number>;
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    conversionRate: number;
    recentActivity: any[];
    pushSubscriptions: number;
    queueStatus: any;
}

@Injectable()
export class NotificationsService {
    private readonly logger = new Logger(NotificationsService.name);
    private pushSubscriptions = new Map<string, PushSubscription>();
    private emailTransporter: nodemailer.Transporter;
    private twilioClient: twilio.Twilio;
    private readonly VAPID_KEYS = {
        publicKey: process.env.VAPID_PUBLIC_KEY || '',
        privateKey: process.env.VAPID_PRIVATE_KEY || '',
    };

    constructor(
        @InjectModel(Notification.name) private notificationModel: Model<Notification>,
        @InjectQueue('notifications') private notificationsQueue: BullQueue,
        private usersService: UsersService,
        private eventEmitter: EventEmitter2,
    ) {
        this.initializeServices();
    }

    private initializeServices(): void {
        // Inicializar web-push
        if (this.VAPID_KEYS.publicKey && this.VAPID_KEYS.privateKey) {
            webpush.setVapidDetails(
                'mailto:notifications@emocare.ai',
                this.VAPID_KEYS.publicKey,
                this.VAPID_KEYS.privateKey
            );
            this.logger.log('Web Push inicializado correctamente');
        } else {
            this.logger.warn('VAPID keys no configuradas. Push notifications deshabilitadas.');
        }

        // Inicializar email (usando Mailtrap para desarrollo)
        this.emailTransporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST || 'sandbox.smtp.mailtrap.io',
            port: parseInt(process.env.EMAIL_PORT || '2525'),
            auth: {
                user: process.env.EMAIL_USER || 'test',
                pass: process.env.EMAIL_PASS || 'test',
            },
        });

        // Inicializar Twilio (SMS)
        if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
            this.twilioClient = twilio(
                process.env.TWILIO_ACCOUNT_SID,
                process.env.TWILIO_AUTH_TOKEN
            );
            this.logger.log('Twilio (SMS) inicializado correctamente');
        } else {
            this.logger.warn('Twilio credentials no configuradas. SMS deshabilitado.');
        }
    }

    // ðŸ”” Enviar NotificaciÃ³n Principal
    async sendNotification(options: SendNotificationOptions): Promise<{
        success: boolean;
        notificationId: string;
        results: Array<{
            userId: string;
            channel: NotificationChannel;
            status: string;
            messageId?: string;
            error?: string;
        }>;
    }> {
        const startTime = Date.now();
        const notificationId = uuidv4();

        try {
            // 1. Validar opciones
            this.validateNotificationOptions(options);

            // 2. Convertir userId a array si es string
            const userIds = Array.isArray(options.userId) ? options.userId : [options.userId];

            // 3. Determinar canales
            const channels = options.channels || this.getDefaultChannels(options.type, options.priority);

            // 4. Determinar prioridad
            const priority = options.priority || this.getDefaultPriority(options.type);

            // 5. Crear notificaciÃ³n en base de datos
            const notification = await this.notificationModel.create({
                notificationId,
                userId: userIds,
                type: options.type,
                title: options.title,
                message: options.message,
                data: options.data || {},
                priority,
                channels,
                status: options.scheduledFor ? NotificationStatus.SCHEDULED : NotificationStatus.DRAFT,
                deliveryStatus: {},
                scheduledFor: options.scheduledFor,
                expiresAt: options.ttl ? new Date(Date.now() + options.ttl * 1000) : undefined,
                metadata: {
                    campaignId: options.data?.campaignId,
                    segment: options.data?.segment,
                    templateId: options.data?.templateId,
                    ackRequired: options.requireInteraction || false,
                    ttl: options.ttl,
                    badge: options.badge,
                    sound: options.sound,
                    imageUrl: options.imageUrl,
                    deepLink: options.deepLink,
                    category: options.category,
                    threadId: options.threadId,
                    silent: options.silent,
                    vibrate: options.vibrate,
                },
                analytics: {
                    deliveryRate: 0,
                    openRate: 0,
                    clickRate: 0,
                    conversionRate: 0,
                    unsubscriptions: 0,
                    complaints: 0,
                },
            });

            // 6. Programar o enviar inmediatamente
            let results: Array<{
                userId: string;
                channel: NotificationChannel;
                status: string;
                messageId?: string;
                error?: string;
            }> = [];

            if (options.scheduledFor) {
                // Programar para envÃ­o futuro
                await this.scheduleNotificationDelivery(notification);
                results = userIds.map(userId => ({
                    userId,
                    channel: channels[0],
                    status: 'scheduled',
                }));
            } else {
                // Enviar inmediatamente
                results = await this.deliverNotification(notification);
            }

            // 7. Actualizar estado
            const sentCount = results.filter(r => r.status === 'sent' || r.status === 'delivered').length;
            const totalCount = results.length;

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                status: sentCount > 0 ? NotificationStatus.SENT : NotificationStatus.FAILED,
                sentAt: new Date(),
                'analytics.deliveryRate': totalCount > 0 ? (sentCount / totalCount) * 100 : 0,
            });

            // 8. Emitir evento
            this.eventEmitter.emit('notification.sent', {
                notificationId: notification.notificationId,
                type: notification.type,
                priority: notification.priority,
                channels: notification.channels,
                userIds: notification.userId,
                sentCount,
                totalCount,
                processingTime: Date.now() - startTime,
            });

            // 9. Retornar resultados
            return {
                success: sentCount > 0,
                notificationId: notification.notificationId,
                results,
            };

        } catch (error) {
            this.logger.error(`Error enviando notificaciÃ³n ${notificationId}:`, error);

            return {
                success: false,
                notificationId,
                results: [{
                    userId: Array.isArray(options.userId) ? options.userId[0] : options.userId,
                    channel: options.channels?.[0] || NotificationChannel.IN_APP,
                    status: 'failed',
                    error: error.message,
                }],
            };
        }
    }

    // ðŸ“± Push Notifications
    private async sendPushNotification(
        userId: string,
        notification: Notification,
        subscription: PushSubscription
    ): Promise<{ success: boolean; messageId?: string; error?: string }> {
        try {
            const payload = JSON.stringify({
                title: notification.title,
                body: notification.message,
                icon: notification.metadata?.imageUrl || '/icon-192.png',
                badge: notification.metadata?.badge ? `/badge-${notification.metadata.badge}.png` : '/badge-72.png',
                image: notification.metadata?.imageUrl,
                data: {
                    notificationId: notification.notificationId,
                    type: notification.type,
                    deepLink: notification.metadata?.deepLink,
                    category: notification.metadata?.category,
                    threadId: notification.metadata?.threadId,
                    ...notification.data,
                },
                actions: notification.metadata?.requireInteraction ? [
                    {
                        action: 'view',
                        title: 'Ver',
                    },
                    {
                        action: 'dismiss',
                        title: 'Descartar',
                    },
                ] : undefined,
                vibrate: notification.metadata?.vibrate,
                silent: notification.metadata?.silent,
                requireInteraction: notification.metadata?.requireInteraction,
                timestamp: Date.now(),
                tag: notification.metadata?.threadId,
            });

            const pushOptions = {
                TTL: notification.metadata?.ttl || 86400, // 24 horas por defecto
                urgency: notification.priority === NotificationPriority.URGENT ? 'high' : 'normal',
            };

            const result = await webpush.sendNotification(subscription, payload, pushOptions);

            // Extraer messageId del resultado (depende del proveedor)
            const messageId = this.extractPushMessageId(result);

            // Actualizar estado de entrega
            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.push': {
                        status: 'delivered',
                        sentAt: new Date(),
                        deliveredAt: new Date(),
                        deviceToken: subscription.endpoint,
                        messageId,
                    },
                },
            });

            // Registrar mÃ©trica de entrega
            this.recordDeliveryMetric(userId, 'push', 'delivered');

            return {
                success: true,
                messageId,
            };

        } catch (error) {
            this.logger.error(`Error enviando push a ${userId}:`, error);

            // Determinar tipo de error
            let errorType = 'unknown';
            let shouldRemoveSubscription = false;

            if (error.statusCode === 410) {
                errorType = 'subscription_expired';
                shouldRemoveSubscription = true;
            } else if (error.statusCode === 404) {
                errorType = 'subscription_not_found';
                shouldRemoveSubscription = true;
            } else if (error.statusCode === 429) {
                errorType = 'rate_limited';
            }

            // Actualizar estado de error
            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.push': {
                        status: 'failed',
                        sentAt: new Date(),
                        error: error.message,
                        errorType,
                    },
                },
            });

            // Remover suscripciÃ³n si es necesario
            if (shouldRemoveSubscription) {
                this.pushSubscriptions.delete(userId);
                this.logger.warn(`SuscripciÃ³n push removida para usuario ${userId}`);
            }

            // Registrar mÃ©trica de fallo
            this.recordDeliveryMetric(userId, 'push', 'failed', errorType);

            return {
                success: false,
                error: error.message,
            };
        }
    }

    private extractPushMessageId(result: any): string {
        // ImplementaciÃ³n especÃ­fica segÃºn proveedor
        // Firebase: result.messageId
        // Apple: result.apns-id
        return result.headers?.['message-id'] || uuidv4();
    }

    // ðŸ“§ Email Notifications
    private async sendEmailNotification(
        userId: string,
        notification: Notification,
        userEmail: string
    ): Promise<{ success: boolean; messageId?: string; error?: string }> {
        try {
            const template = this.getEmailTemplate(notification.type, notification.data);

            const mailOptions = {
                from: process.env.EMAIL_FROM || 'EmoCare <notifications@emocare.ai>',
                to: userEmail,
                subject: notification.title,
                html: template,
                text: notification.message,
                headers: {
                    'X-Notification-ID': notification.notificationId,
                    'X-Notification-Type': notification.type,
                    'X-Priority': notification.priority,
                },
            };

            const result = await this.emailTransporter.sendMail(mailOptions);

            // Actualizar estado de entrega
            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.email': {
                        status: 'sent',
                        sentAt: new Date(),
                        messageId: result.messageId,
                    },
                },
            });

            // Registrar mÃ©trica
            this.recordDeliveryMetric(userId, 'email', 'sent');

            return {
                success: true,
                messageId: result.messageId,
            };

        } catch (error) {
            this.logger.error(`Error enviando email a ${userId}:`, error);

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.email': {
                        status: 'failed',
                        sentAt: new Date(),
                        error: error.message,
                    },
                },
            });

            this.recordDeliveryMetric(userId, 'email', 'failed');

            return {
                success: false,
                error: error.message,
            };
        }
    }

    private getEmailTemplate(type: NotificationType, data: any): string {
        const templates = {
            [NotificationType.SYSTEM]: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
            .content { background: #f9fafb; padding: 30px; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; color: #6b7280; font-size: 12px; padding: 20px; }
            .button { background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>EmoCare</h1>
            </div>
            <div class="content">
              <h2>{{title}}</h2>
              <p>{{message}}</p>
              {{#if data.actionUrl}}
              <p style="text-align: center; margin: 30px 0;">
                <a href="{{data.actionUrl}}" class="button">Tomar acciÃ³n</a>
              </p>
              {{/if}}
            </div>
            <div class="footer">
              <p>Â© ${new Date().getFullYear()} EmoCare. Todos los derechos reservados.</p>
              <p>
                <a href="{{unsubscribeUrl}}">Darme de baja</a> | 
                <a href="{{preferencesUrl}}">Preferencias</a>
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
            [NotificationType.EMERGENCY]: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 20px; text-align: center; }
            .content { background: #fef2f2; padding: 30px; border-radius: 8px; margin: 20px 0; border: 2px solid #dc2626; }
            .urgent { color: #dc2626; font-weight: bold; }
            .resources { background: #f3f4f6; padding: 15px; border-radius: 6px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>ðŸš¨ EMERGENCIA - EmoCare</h1>
            </div>
            <div class="content">
              <h2 class="urgent">{{title}}</h2>
              <p>{{message}}</p>
              
              {{#if data.emergencyResources}}
              <div class="resources">
                <h3>Recursos de Emergencia:</h3>
                <ul>
                  {{#each data.emergencyResources}}
                  <li><strong>{{this.name}}:</strong> {{this.contact}}</li>
                  {{/each}}
                </ul>
              </div>
              {{/if}}
              
              {{#if data.instructions}}
              <p><strong>Instrucciones:</strong> {{data.instructions}}</p>
              {{/if}}
            </div>
          </div>
        </body>
        </html>
      `,
        };

        const template = templates[type] || templates[NotificationType.SYSTEM];

        // Reemplazar variables (en producciÃ³n usar un motor de plantillas)
        return template
            .replace(/{{title}}/g, data.title || '')
            .replace(/{{message}}/g, data.message || '')
            .replace(/{{unsubscribeUrl}}/g, `${process.env.FRONTEND_URL}/unsubscribe`)
            .replace(/{{preferencesUrl}}/g, `${process.env.FRONTEND_URL}/preferences`);
    }

    // ðŸ“± SMS Notifications
    private async sendSMSNotification(
        userId: string,
        notification: Notification,
        userPhone: string
    ): Promise<{ success: boolean; messageId?: string; error?: string }> {
        try {
            if (!this.twilioClient) {
                throw new Error('Twilio no configurado');
            }

            // Acortar mensaje para SMS (160 caracteres mÃ¡ximo)
            const smsMessage = notification.message.length > 150
                ? notification.message.substring(0, 147) + '...'
                : notification.message;

            const result = await this.twilioClient.messages.create({
                body: `${notification.title}: ${smsMessage}`,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: userPhone,
                statusCallback: `${process.env.API_URL}/notifications/sms/callback`,
            });

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.sms': {
                        status: 'sent',
                        sentAt: new Date(),
                        messageId: result.sid,
                    },
                },
            });

            this.recordDeliveryMetric(userId, 'sms', 'sent');

            return {
                success: true,
                messageId: result.sid,
            };

        } catch (error) {
            this.logger.error(`Error enviando SMS a ${userId}:`, error);

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.sms': {
                        status: 'failed',
                        sentAt: new Date(),
                        error: error.message,
                    },
                },
            });

            this.recordDeliveryMetric(userId, 'sms', 'failed');

            return {
                success: false,
                error: error.message,
            };
        }
    }

    // ðŸ“² In-App Notifications (WebSocket)
    private async sendInAppNotification(
        userId: string,
        notification: Notification
    ): Promise<{ success: boolean; error?: string }> {
        try {
            // Emitir evento WebSocket
            this.eventEmitter.emit('notification.in_app', {
                userId,
                notification: {
                    id: notification.notificationId,
                    type: notification.type,
                    title: notification.title,
                    message: notification.message,
                    data: notification.data,
                    priority: notification.priority,
                    timestamp: new Date(),
                    read: false,
                    badge: notification.metadata?.badge,
                    sound: notification.metadata?.sound,
                    imageUrl: notification.metadata?.imageUrl,
                    deepLink: notification.metadata?.deepLink,
                    category: notification.metadata?.category,
                    threadId: notification.metadata?.threadId,
                },
            });

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.in_app': {
                        status: 'delivered',
                        deliveredAt: new Date(),
                    },
                },
            });

            this.recordDeliveryMetric(userId, 'in_app', 'delivered');

            return { success: true };

        } catch (error) {
            this.logger.error(`Error enviando notificaciÃ³n in-app a ${userId}:`, error);

            await this.notificationModel.findByIdAndUpdate(notification._id, {
                $set: {
                    'deliveryStatus.in_app': {
                        status: 'failed',
                        error: error.message,
                    },
                },
            });

            this.recordDeliveryMetric(userId, 'in_app', 'failed');

            return {
                success: false,
                error: error.message,
            };
        }
    }

    // ðŸ”§ Helper Methods
    private validateNotificationOptions(options: SendNotificationOptions): void {
        if (!options.userId || (Array.isArray(options.userId) && options.userId.length === 0)) {
            throw new BadRequestException('userId es requerido');
        }

        if (!options.type || !Object.values(NotificationType).includes(options.type)) {
            throw new BadRequestException('Tipo de notificaciÃ³n invÃ¡lido');
        }

        if (!options.title || options.title.trim().length === 0) {
            throw new BadRequestException('TÃ­tulo es requerido');
        }

        if (!options.message || options.message.trim().length === 0) {
            throw new BadRequestException('Mensaje es requerido');
        }

        if (options.channels) {
            const validChannels = Object.values(NotificationChannel);
            for (const channel of options.channels) {
                if (!validChannels.includes(channel)) {
                    throw new BadRequestException(`Canal invÃ¡lido: ${channel}`);
                }
            }
        }

        if (options.priority && !Object.values(NotificationPriority).includes(options.priority)) {
            throw new BadRequestException('Prioridad invÃ¡lida');
        }
    }

    private getDefaultChannels(type: NotificationType, priority?: NotificationPriority): NotificationChannel[] {
        const channelConfigs = {
            [NotificationType.EMERGENCY]: [
                NotificationChannel.PUSH,
                NotificationChannel.SMS,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.ALERT]: [
                NotificationChannel.PUSH,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.REMINDER]: [
                NotificationChannel.PUSH,
                NotificationChannel.EMAIL,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.UPDATE]: [
                NotificationChannel.EMAIL,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.PROMOTIONAL]: [
                NotificationChannel.EMAIL,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.SYSTEM]: [
                NotificationChannel.IN_APP,
                NotificationChannel.EMAIL,
            ],
            [NotificationType.ACHIEVEMENT]: [
                NotificationChannel.PUSH,
                NotificationChannel.IN_APP,
            ],
            [NotificationType.SOCIAL]: [
                NotificationChannel.IN_APP,
            ],
        };

        // Si es urgente, agregar SMS
        if (priority === NotificationPriority.URGENT) {
            const channels = channelConfigs[type] || [NotificationChannel.IN_APP];
            if (!channels.includes(NotificationChannel.SMS)) {
                channels.push(NotificationChannel.SMS);
            }
            return channels;
        }

        return channelConfigs[type] || [NotificationChannel.IN_APP];
    }

    private getDefaultPriority(type: NotificationType): NotificationPriority {
        const priorityMap = {
            [NotificationType.EMERGENCY]: NotificationPriority.URGENT,
            [NotificationType.ALERT]: NotificationPriority.HIGH,
            [NotificationType.REMINDER]: NotificationPriority.NORMAL,
            [NotificationType.UPDATE]: NotificationPriority.NORMAL,
            [NotificationType.PROMOTIONAL]: NotificationPriority.LOW,
            [NotificationType.SYSTEM]: NotificationPriority.NORMAL,
            [NotificationType.ACHIEVEMENT]: NotificationPriority.NORMAL,
            [NotificationType.SOCIAL]: NotificationPriority.LOW,
        };

        return priorityMap[type] || NotificationPriority.NORMAL;
    }

    private async deliverNotification(
        notification: Notification
    ): Promise<Array<{
        userId: string;
        channel: NotificationChannel;
        status: string;
        messageId?: string;
        error?: string;
    }>> {
        const results: Array<{
            userId: string;
            channel: NotificationChannel;
            status: string;
            messageId?: string;
            error?: string;
        }> = [];

        // Procesar cada usuario
        for (const userId of notification.userId) {
            // Obtener informaciÃ³n del usuario
            const user = await this.usersService.findById(userId);
            if (!user) {
                this.logger.warn(`Usuario ${userId} no encontrado para notificaciÃ³n`);
                continue;
            }

            // Enviar por cada canal
            for (const channel of notification.channels) {
                try {
                    let result: { success: boolean; messageId?: string; error?: string };

                    switch (channel) {
                        case NotificationChannel.PUSH:
                            const subscription = this.pushSubscriptions.get(userId);
                            if (subscription) {
                                result = await this.sendPushNotification(userId, notification, subscription);
                            } else {
                                result = { success: false, error: 'No subscription' };
                            }
                            break;

                        case NotificationChannel.EMAIL:
                            if (user.email && user.emailVerified) {
                                result = await this.sendEmailNotification(userId, notification, user.email);
                            } else {
                                result = { success: false, error: 'No email or not verified' };
                            }
                            break;

                        case NotificationChannel.SMS:
                            if (user.phone && user.phoneVerified) {
                                result = await this.sendSMSNotification(userId, notification, user.phone);
                            } else {
                                result = { success: false, error: 'No phone or not verified' };
                            }
                            break;

                        case NotificationChannel.IN_APP:
                            result = await this.sendInAppNotification(userId, notification);
                            break;

                        case NotificationChannel.WHATSAPP:
                            // Implementar WhatsApp si es necesario
                            result = { success: false, error: 'WhatsApp not implemented' };
                            break;

                        default:
                            result = { success: false, error: 'Unknown channel' };
                    }

                    results.push({
                        userId,
                        channel,
                        status: result.success ? 'sent' : 'failed',
                        messageId: result.messageId,
                        error: result.error,
                    });

                } catch (error) {
                    this.logger.error(`Error enviando ${channel} a ${userId}:`, error);

                    results.push({
                        userId,
                        channel,
                        status: 'failed',
                        error: error.message,
                    });
                }
            }
        }

        return results;
    }

    private async scheduleNotificationDelivery(notification: Notification): Promise<void> {
        const delay = notification.scheduledFor.getTime() - Date.now();

        if (delay > 0) {
            // Programar en cola Bull
            await this.notificationsQueue.add(
                'deliver-scheduled',
                { notificationId: notification._id.toString() },
                {
                    delay,
                    jobId: `notification_${notification.notificationId}`,
                    attempts: 3,
                    backoff: {
                        type: 'exponential',
                        delay: 5000,
                    },
                }
            );

            this.logger.log(`NotificaciÃ³n ${notification.notificationId} programada para ${notification.scheduledFor}`);
        } else {
            // Si ya pasÃ³ la hora, enviar inmediatamente
            await this.deliverNotification(notification);
        }
    }

    private recordDeliveryMetric(
        userId: string,
        channel: NotificationChannel,
        status: 'sent' | 'delivered' | 'failed' | 'opened' | 'clicked',
        errorType?: string
    ): void {
        this.eventEmitter.emit('notification.metric', {
            userId,
            channel,
            status,
            errorType,
            timestamp: new Date(),
        });
    }

    // ðŸ“ Registrar SuscripciÃ³n Push
    async registerPushSubscription(
        userId: string,
        subscription: PushSubscription
    ): Promise<{ success: boolean; message: string }> {
        try {
            // Validar suscripciÃ³n
            if (!subscription.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
                throw new BadRequestException('SuscripciÃ³n push invÃ¡lida');
            }

            // Guardar suscripciÃ³n
            this.pushSubscriptions.set(userId, subscription);

            // TambiÃ©n guardar en base de datos para persistencia
            await this.usersService.update(userId, {
                'metadata.pushSubscription': subscription,
                'metadata.pushSubscriptionUpdated': new Date(),
            });

            this.logger.log(`SuscripciÃ³n push registrada para usuario ${userId}`);

            // Enviar notificaciÃ³n de confirmaciÃ³n
            await this.sendNotification({
                userId,
                type: NotificationType.SYSTEM,
                title: 'Notificaciones activadas',
                message: 'Â¡Ahora recibirÃ¡s recordatorios y actualizaciones importantes en tu dispositivo!',
                channels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
            });

            return {
                success: true,
                message: 'SuscripciÃ³n push registrada exitosamente',
            };

        } catch (error) {
            this.logger.error(`Error registrando suscripciÃ³n push para ${userId}:`, error);

            return {
                success: false,
                message: error.message,
            };
        }
    }

    async removePushSubscription(userId: string): Promise<{ success: boolean; message: string }> {
        try {
            const removed = this.pushSubscriptions.delete(userId);

            if (removed) {
                await this.usersService.update(userId, {
                    'metadata.pushSubscription': null,
                    'metadata.pushSubscriptionUpdated': null,
                });

                this.logger.log(`SuscripciÃ³n push removida para usuario ${userId}`);

                return {
                    success: true,
                    message: 'SuscripciÃ³n push removida exitosamente',
                };
            } else {
                return {
                    success: false,
                    message: 'No se encontrÃ³ suscripciÃ³n push',
                };
            }
        } catch (error) {
            this.logger.error(`Error removiendo suscripciÃ³n push para ${userId}:`, error);

            return {
                success: false,
                message: error.message,
            };
        }
    }

    // ðŸ“‹ Obtener Notificaciones del Usuario
    async getUserNotifications(
        userId: string,
        options: {
            limit?: number;
            offset?: number;
            unreadOnly?: boolean;
            types?: NotificationType[];
            channels?: NotificationChannel[];
            startDate?: Date;
            endDate?: Date;
            sortBy?: 'createdAt' | 'priority' | 'type';
            sortOrder?: 'asc' | 'desc';
        } = {}
    ): Promise<{
        notifications: Notification[];
        total: number;
        unreadCount: number;
        pagination: {
            page: number;
            limit: number;
            totalPages: number;
        };
    }> {
        const {
            limit = 20,
            offset = 0,
            unreadOnly = false,
            types,
            channels,
            startDate,
            endDate,
            sortBy = 'createdAt',
            sortOrder = 'desc',
        } = options;

        const query: any = { userId: { $in: [userId] } };

        if (unreadOnly) {
            query.read = false;
        }

        if (types && types.length > 0) {
            query.type = { $in: types };
        }

        if (channels && channels.length > 0) {
            query.channels = { $in: channels };
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = startDate;
            if (endDate) query.createdAt.$lte = endDate;
        }

        // Calcular pÃ¡gina
        const page = Math.floor(offset / limit) + 1;

        const [notifications, total, unreadCount] = await Promise.all([
            this.notificationModel
                .find(query)
                .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
                .skip(offset)
                .limit(limit)
                .lean()
                .exec(),
            this.notificationModel.countDocuments(query),
            this.notificationModel.countDocuments({ userId: { $in: [userId] }, read: false }),
        ]);

        return {
            notifications: notifications as unknown as unknown as Notification[],
            total,
            unreadCount,
            pagination: {
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    // âœ… Marcar como LeÃ­da
    async markAsRead(
        userId: string,
        notificationId: string
    ): Promise<{ success: boolean; message: string }> {
        try {
            const result = await this.notificationModel.updateOne(
                {
                    _id: notificationId,
                    userId: { $in: [userId] },
                },
                {
                    read: true,
                    readAt: new Date(),
                }
            );

            if (result.modifiedCount === 0) {
                throw new NotFoundException(`NotificaciÃ³n no encontrada o no tienes permisos`);
            }

            // Registrar mÃ©trica de apertura
            this.recordDeliveryMetric(userId, 'in_app', 'opened');

            return {
                success: true,
                message: 'NotificaciÃ³n marcada como leÃ­da',
            };

        } catch (error) {
            this.logger.error(`Error marcando notificaciÃ³n ${notificationId} como leÃ­da:`, error);

            return {
                success: false,
                message: error.message,
            };
        }
    }

    async markAllAsRead(userId: string): Promise<{ success: boolean; count: number }> {
        try {
            const result = await this.notificationModel.updateMany(
                {
                    userId: { $in: [userId] },
                    read: false,
                },
                {
                    read: true,
                    readAt: new Date(),
                }
            );

            this.logger.log(`Todas las notificaciones marcadas como leÃ­das para usuario ${userId}: ${result.modifiedCount}`);

            return {
                success: true,
                count: result.modifiedCount,
            };

        } catch (error) {
            this.logger.error(`Error marcando todas las notificaciones como leÃ­das para ${userId}:`, error);

            return {
                success: false,
                count: 0,
            };
        }
    }

    // ðŸ—‘ï¸ Eliminar NotificaciÃ³n
    async deleteNotification(
        userId: string,
        notificationId: string
    ): Promise<{ success: boolean; message: string }> {
        try {
            const result = await this.notificationModel.updateOne(
                {
                    _id: notificationId,
                    userId: { $in: [userId] },
                },
                {
                    archived: true,
                    archivedAt: new Date(),
                }
            );

            if (result.modifiedCount === 0) {
                throw new NotFoundException(`NotificaciÃ³n no encontrada o no tienes permisos`);
            }

            return {
                success: true,
                message: 'NotificaciÃ³n archivada',
            };

        } catch (error) {
            this.logger.error(`Error archivando notificaciÃ³n ${notificationId}:`, error);

            return {
                success: false,
                message: error.message,
            };
        }
    }

    async deleteAllRead(userId: string): Promise<{ success: boolean; count: number }> {
        try {
            const result = await this.notificationModel.updateMany(
                {
                    userId: { $in: [userId] },
                    read: true,
                    archived: false,
                },
                {
                    archived: true,
                    archivedAt: new Date(),
                }
            );

            return {
                success: true,
                count: result.modifiedCount,
            };

        } catch (error) {
            this.logger.error(`Error archivando notificaciones leÃ­das para ${userId}:`, error);

            return {
                success: false,
                count: 0,
            };
        }
    }

    // ðŸ”” Notificaciones Programadas (CRON)
    @Cron(CronExpression.EVERY_MINUTE)
    async processScheduledNotifications(): Promise<void> {
        try {
            const now = new Date();
            const scheduledNotifications = await this.notificationModel
                .find({
                    status: NotificationStatus.SCHEDULED,
                    scheduledFor: { $lte: now },
                    'deliveryStatus.push': { $ne: 'delivered' }, // No procesar ya entregadas
                })
                .limit(100) // Procesar en lotes
                .lean()
                .exec();

            if (scheduledNotifications.length === 0) {
                return;
            }

            this.logger.log(`Procesando ${scheduledNotifications.length} notificaciones programadas`);

            for (const notification of scheduledNotifications) {
                try {
                    // Enviar notificaciÃ³n
                    const results = await this.deliverNotification(notification as unknown as Notification);

                    // Actualizar estado
                    const sentCount = results.filter(r => r.status === 'sent' || r.status === 'delivered').length;

                    await this.notificationModel.findByIdAndUpdate(notification._id, {
                        status: sentCount > 0 ? NotificationStatus.SENT : NotificationStatus.FAILED,
                        sentAt: now,
                    });

                } catch (error) {
                    this.logger.error(`Error procesando notificaciÃ³n programada ${notification.notificationId}:`, error);

                    await this.notificationModel.findByIdAndUpdate(notification._id, {
                        status: NotificationStatus.FAILED,
                        retryCount: (notification.retryCount || 0) + 1,
                        nextRetryAt: new Date(now.getTime() + 5 * 60 * 1000), // Reintentar en 5 minutos
                        error: error.message,
                    });
                }
            }

        } catch (error) {
            this.logger.error('Error procesando notificaciones programadas:', error);
        }
    }

    @Cron(CronExpression.EVERY_HOUR)
    async cleanupExpiredNotifications(): Promise<void> {
        try {
            const expiredDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000); // 30 dÃ­as

            const result = await this.notificationModel.deleteMany({
                $or: [
                    { expiresAt: { $lt: new Date() } },
                    {
                        archived: true,
                        archivedAt: { $lt: expiredDate },
                    },
                    {
                        status: NotificationStatus.FAILED,
                        retryCount: { $gte: 3 },
                        nextRetryAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // 7 dÃ­as sin Ã©xito
                    },
                ],
            });

            if (result.deletedCount > 0) {
                this.logger.log(`Notificaciones expiradas limpiadas: ${result.deletedCount}`);
            }

        } catch (error) {
            this.logger.error('Error limpiando notificaciones expiradas:', error);
        }
    }

    // ðŸ“Š MÃ©tricas de Notificaciones
    async getNotificationMetrics(timeRange: 'day' | 'week' | 'month' = 'day'): Promise<NotificationMetrics> {
        try {
            const startDate = this.getTimeRangeStart(timeRange);

            const [
                totalSent,
                totalDelivered,
                byType,
                byChannel,
                byPriority,
                recentActivity,
                queueStatus,
            ] = await Promise.all([
                this.notificationModel.countDocuments({
                    sentAt: { $gte: startDate },
                }),
                this.notificationModel.countDocuments({
                    sentAt: { $gte: startDate },
                    $or: [
                        { 'deliveryStatus.push.status': 'delivered' },
                        { 'deliveryStatus.email.status': 'sent' },
                        { 'deliveryStatus.sms.status': 'sent' },
                        { 'deliveryStatus.in_app.status': 'delivered' },
                    ],
                }),
                this.notificationModel.aggregate([
                    {
                        $match: { sentAt: { $gte: startDate } },
                    },
                    {
                        $group: {
                            _id: '$type',
                            count: { $sum: 1 },
                        },
                    },
                ]),
                this.notificationModel.aggregate([
                    {
                        $match: { sentAt: { $gte: startDate } },
                    },
                    {
                        $unwind: '$channels',
                    },
                    {
                        $group: {
                            _id: '$channels',
                            count: { $sum: 1 },
                        },
                    },
                ]),
                this.notificationModel.aggregate([
                    {
                        $match: { sentAt: { $gte: startDate } },
                    },
                    {
                        $group: {
                            _id: '$priority',
                            count: { $sum: 1 },
                        },
                    },
                ]),
                this.notificationModel
                    .find({
                        sentAt: { $gte: startDate },
                    })
                    .sort({ sentAt: -1 })
                    .limit(10)
                    .lean()
                    .exec(),
                this.getQueueStatus(),
            ]);

            // Calcular tasas
            const deliveryRate = totalSent > 0 ? (totalDelivered / totalSent) * 100 : 0;

            // Convertir agregaciones a objetos
            const typeDistribution = byType.reduce((acc, curr) => {
                acc[curr._id] = curr.count;
                return acc;
            }, {} as Record<NotificationType, number>);

            const channelDistribution = byChannel.reduce((acc, curr) => {
                acc[curr._id] = curr.count;
                return acc;
            }, {} as Record<NotificationChannel, number>);

            const priorityDistribution = byPriority.reduce((acc, curr) => {
                acc[curr._id] = curr.count;
                return acc;
            }, {} as Record<NotificationPriority, number>);

            // Obtener tasas de apertura y clics (simplificado)
            const openRate = await this.calculateOpenRate(startDate);
            const clickRate = await this.calculateClickRate(startDate);
            const conversionRate = await this.calculateConversionRate(startDate);

            return {
                totalSent,
                totalDelivered,
                byType: typeDistribution,
                byChannel: channelDistribution,
                byPriority: priorityDistribution,
                deliveryRate,
                openRate,
                clickRate,
                conversionRate,
                recentActivity,
                pushSubscriptions: this.pushSubscriptions.size,
                queueStatus,
            };

        } catch (error) {
            this.logger.error('Error obteniendo mÃ©tricas de notificaciones:', error);

            return this.getDefaultMetrics();
        }
    }

    private getTimeRangeStart(timeRange: string): Date {
        const now = new Date();

        switch (timeRange) {
            case 'day':
                return new Date(now.getTime() - 24 * 60 * 60 * 1000);
            case 'week':
                return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            case 'month':
                return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            default:
                return new Date(now.getTime() - 24 * 60 * 60 * 1000);
        }
    }

    private async getQueueStatus(): Promise<any> {
        try {
            const [waiting, active, completed, failed, delayed] = await Promise.all([
                this.notificationsQueue.getWaitingCount(),
                this.notificationsQueue.getActiveCount(),
                this.notificationsQueue.getCompletedCount(),
                this.notificationsQueue.getFailedCount(),
                this.notificationsQueue.getDelayedCount(),
            ]);

            return {
                waiting,
                active,
                completed,
                failed,
                delayed,
                total: waiting + active + completed + failed + delayed,
            };
        } catch (error) {
            return {
                error: 'Queue not available',
            };
        }
    }

    private async calculateOpenRate(startDate: Date): Promise<number> {
        // Simulado - en producciÃ³n consultarÃ­a eventos de apertura
        const openedCount = await this.notificationModel.countDocuments({
            read: true,
            readAt: { $gte: startDate },
        });

        const totalSent = await this.notificationModel.countDocuments({
            sentAt: { $gte: startDate },
        });

        return totalSent > 0 ? (openedCount / totalSent) * 100 : 0;
    }

    private async calculateClickRate(startDate: Date): Promise<number> {
        // Simulado - en producciÃ³n consultarÃ­a eventos de clics
        const clickedCount = await this.notificationModel.countDocuments({
            'analytics.clicked': true,
            sentAt: { $gte: startDate },
        });

        const totalSent = await this.notificationModel.countDocuments({
            sentAt: { $gte: startDate },
        });

        return totalSent > 0 ? (clickedCount / totalSent) * 100 : 0;
    }

    private async calculateConversionRate(startDate: Date): Promise<number> {
        // Simulado - en producciÃ³n consultarÃ­a conversiones
        const convertedCount = await this.notificationModel.countDocuments({
            'analytics.converted': true,
            sentAt: { $gte: startDate },
        });

        const totalSent = await this.notificationModel.countDocuments({
            sentAt: { $gte: startDate },
        });

        return totalSent > 0 ? (convertedCount / totalSent) * 100 : 0;
    }

    private getDefaultMetrics(): NotificationMetrics {
        return {
            totalSent: 0,
            totalDelivered: 0,
            byType: {} as Record<NotificationType, number>,
            byChannel: {} as Record<NotificationChannel, number>,
            byPriority: {} as Record<NotificationPriority, number>,
            deliveryRate: 0,
            openRate: 0,
            clickRate: 0,
            conversionRate: 0,
            recentActivity: [],
            pushSubscriptions: 0,
            queueStatus: {},
        };
    }

    // ðŸš¨ Notificaciones de Emergencia
    async sendEmergencyAlert(data: {
        userIds: string[];
        emergencyType: 'wellness_critical' | 'system_down' | 'security_breach' | 'natural_disaster' | 'medical_emergency';
        message: string;
        instructions: string;
        resources?: Array<{ name: string; contact: string; type: string }>;
    }): Promise<{
        success: boolean;
        notificationId: string;
        results: any[];
    }> {
        const emergencyResources = data.resources || this.getDefaultEmergencyResources(data.emergencyType);

        const result = await this.sendNotification({
            userId: data.userIds,
            type: NotificationType.EMERGENCY,
            title: `ðŸš¨ EMERGENCIA: ${this.getEmergencyTitle(data.emergencyType)}`,
            message: data.message,
            data: {
                emergencyType: data.emergencyType,
                instructions: data.instructions,
                emergencyResources,
                timestamp: new Date(),
                priority: 'urgent',
            },
            priority: NotificationPriority.URGENT,
            channels: [
                NotificationChannel.PUSH,
                NotificationChannel.SMS,
                NotificationChannel.EMAIL,
                NotificationChannel.IN_APP,
            ],
            requireInteraction: true,
            ttl: 3600, // 1 hora
            badge: 1,
            sound: 'emergency',
            vibrate: [1000, 1000, 1000],
        });

        // Registrar evento de emergencia
        this.eventEmitter.emit('emergency.alert', {
            emergencyType: data.emergencyType,
            userIds: data.userIds,
            notificationId: result.notificationId,
            timestamp: new Date(),
            resources: emergencyResources,
        });

        return result;
    }

    private getEmergencyTitle(emergencyType: string): string {
        const titles = {
            wellness_critical: 'CRÃTICO - BIENESTAR',
            system_down: 'SISTEMA NO DISPONIBLE',
            security_breach: 'VIOLACIÃ“N DE SEGURIDAD',
            natural_disaster: 'DESASTRE NATURAL',
            medical_emergency: 'EMERGENCIA MÃ‰DICA',
        };

        return titles[emergencyType] || 'EMERGENCIA';
    }

    private getDefaultEmergencyResources(emergencyType: string): Array<{ name: string; contact: string; type: string }> {
        const baseResources = [
            { name: 'LÃ­nea de Crisis', contact: '988', type: 'phone' },
            { name: 'Emergencias', contact: '911', type: 'phone' },
            { name: 'Crisis Text Line', contact: 'EnvÃ­a HOME al 741741', type: 'sms' },
        ];

        const additionalResources = {
            wellness_critical: [
                { name: 'Suicide Prevention Lifeline', contact: '1-800-273-8255', type: 'phone' },
                { name: 'International Suicide Hotlines', contact: 'https://www.iasp.info/', type: 'website' },
            ],
            medical_emergency: [
                { name: 'Poison Control', contact: '1-800-222-1222', type: 'phone' },
                { name: 'Red Cross', contact: '1-800-733-2767', type: 'phone' },
            ],
            natural_disaster: [
                { name: 'FEMA', contact: '1-800-621-3362', type: 'phone' },
                { name: 'Red Cross Shelter', contact: '1-800-733-2767', type: 'phone' },
            ],
        };

        return [...baseResources, ...(additionalResources[emergencyType] || [])];
    }

    // ðŸŽª Notificaciones Masivas
    async sendBulkNotification(data: {
        segment: 'all' | 'premium' | 'trial' | 'inactive' | 'active' | 'high_risk' | 'custom';
        type: NotificationType;
        title: string;
        message: string;
        data?: any;
        channels?: NotificationChannel[];
        priority?: NotificationPriority;
        customUserIds?: string[];
        batchSize?: number;
        delayBetweenBatches?: number;
    }): Promise<{
        success: boolean;
        totalUsers: number;
        batches: number;
        notificationIds: string[];
        errors: string[];
    }> {
        try {
            // 1. Obtener usuarios del segmento
            let userIds: string[];

            if (data.segment === 'custom' && data.customUserIds) {
                userIds = data.customUserIds;
            } else {
                userIds = await this.getUsersBySegment(data.segment);
            }

            if (userIds.length === 0) {
                return {
                    success: false,
                    totalUsers: 0,
                    batches: 0,
                    notificationIds: [],
                    errors: ['No hay usuarios en el segmento especificado'],
                };
            }

            // 2. Configurar lotes
            const batchSize = data.batchSize || 100;
            const delayBetweenBatches = data.delayBetweenBatches || 1000; // 1 segundo
            const batches = Math.ceil(userIds.length / batchSize);

            const notificationIds: string[] = [];
            const errors: string[] = [];

            // 3. Enviar por lotes
            for (let i = 0; i < batches; i++) {
                const start = i * batchSize;
                const end = start + batchSize;
                const batchUserIds = userIds.slice(start, end);

                try {
                    const result = await this.sendNotification({
                        userId: batchUserIds,
                        type: data.type,
                        title: data.title,
                        message: data.message,
                        data: data.data,
                        channels: data.channels,
                        priority: data.priority,
                    });

                    if (result.success) {
                        notificationIds.push(result.notificationId);
                    } else {
                        errors.push(`Batch ${i + 1} failed: ${result.results[0]?.error}`);
                    }

                    // Esperar entre lotes para no saturar
                    if (i < batches - 1) {
                        await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
                    }

                } catch (error) {
                    errors.push(`Batch ${i + 1} error: ${error.message}`);
                }
            }

            // 4. Retornar resultados
            return {
                success: errors.length === 0,
                totalUsers: userIds.length,
                batches,
                notificationIds,
                errors,
            };

        } catch (error) {
            this.logger.error('Error enviando notificaciÃ³n masiva:', error);

            return {
                success: false,
                totalUsers: 0,
                batches: 0,
                notificationIds: [],
                errors: [error.message],
            };
        }
    }

    private async getUsersBySegment(segment: string): Promise<string[]> {
        // En producciÃ³n, consultar base de datos
        // Por ahora, simulaciÃ³n

        const segments = {
            all: ['user1', 'user2', 'user3', 'user4', 'user5'],
            premium: ['user1', 'user2'],
            trial: ['user3', 'user4'],
            inactive: ['user5'],
            active: ['user1', 'user2', 'user3'],
            high_risk: ['user4'],
        };

        return segments[segment] || [];
    }

    // ðŸ”„ Procesamiento en Cola (Bull)
    @Process('deliver-scheduled')
    async handleScheduledNotification(job: any): Promise<void> {
        const { notificationId } = job.data;

        try {
            const notification = await this.notificationModel.findById(notificationId);

            if (!notification) {
                throw new Error(`NotificaciÃ³n ${notificationId} no encontrada`);
            }

            if (notification.status !== NotificationStatus.SCHEDULED) {
                this.logger.warn(`NotificaciÃ³n ${notificationId} no estÃ¡ programada`);
                return;
            }

            // Enviar notificaciÃ³n
            await this.deliverNotification(notification);

            await job.progress(100);

        } catch (error) {
            this.logger.error(`Error procesando notificaciÃ³n programada ${notificationId}:`, error);
            throw error;
        }
    }

    @Process('bulk-delivery')
    async handleBulkDelivery(job: any): Promise<void> {
        const { batch } = job.data;

        try {
            // Procesar lote de notificaciones
            for (const notificationData of batch) {
                await this.sendNotification(notificationData);
            }

            await job.progress(100);

        } catch (error) {
            this.logger.error('Error procesando entrega masiva:', error);
            throw error;
        }
    }

    // ðŸ“ˆ Reportes
    async generateNotificationReport(
        startDate: Date,
        endDate: Date,
        format: 'json' | 'csv' = 'json'
    ): Promise<any> {
        try {
            const notifications = await this.notificationModel
                .find({
                    sentAt: { $gte: startDate, $lte: endDate },
                })
                .sort({ sentAt: 1 })
                .lean()
                .exec();

            const metrics = await this.calculateReportMetrics(notifications);

            const report = {
                reportId: `notification_report_${Date.now()}`,
                period: { startDate, endDate },
                summary: metrics,
                notifications: notifications.map(n => ({
                    id: n.notificationId,
                    type: n.type,
                    title: n.title,
                    priority: n.priority,
                    channels: n.channels,
                    status: n.status,
                    sentAt: n.sentAt,
                    deliveryStatus: n.deliveryStatus,
                    analytics: n.analytics,
                })),
                generatedAt: new Date(),
            };

            if (format === 'csv') {
                return this.convertReportToCSV(report);
            }

            return report;

        } catch (error) {
            this.logger.error('Error generando reporte de notificaciones:', error);
            throw new InternalServerErrorException('Error generando reporte');
        }
    }

    private async calculateReportMetrics(notifications: any[]): Promise<any> {
        if (notifications.length === 0) {
            return { message: 'No hay notificaciones en el perÃ­odo' };
        }

        const metrics = {
            total: notifications.length,
            byType: {},
            byChannel: {},
            byPriority: {},
            deliveryStats: {
                totalSent: 0,
                totalDelivered: 0,
                deliveryRate: 0,
            },
            timeDistribution: {},
        };

        // Calcular distribuciones
        notifications.forEach(notification => {
            // Por tipo
            metrics.byType[notification.type] = (metrics.byType[notification.type] || 0) + 1;

            // Por canal
            notification.channels.forEach((channel: string) => {
                metrics.byChannel[channel] = (metrics.byChannel[channel] || 0) + 1;
            });

            // Por prioridad
            metrics.byPriority[notification.priority] = (metrics.byPriority[notification.priority] || 0) + 1;

            // EstadÃ­sticas de entrega
            if (notification.sentAt) {
                metrics.deliveryStats.totalSent++;

                const isDelivered = Object.values(notification.deliveryStatus || {}).some(
                    (status: any) => status?.status === 'delivered' || status?.status === 'sent'
                );

                if (isDelivered) {
                    metrics.deliveryStats.totalDelivered++;
                }
            }

            // DistribuciÃ³n por hora
            if (notification.sentAt) {
                const hour = new Date(notification.sentAt).getHours();
                metrics.timeDistribution[hour] = (metrics.timeDistribution[hour] || 0) + 1;
            }
        });

        metrics.deliveryStats.deliveryRate = metrics.deliveryStats.totalSent > 0
            ? (metrics.deliveryStats.totalDelivered / metrics.deliveryStats.totalSent) * 100
            : 0;

        return metrics;
    }

    private convertReportToCSV(report: any): string {
        const headers = [
            'ID',
            'Type',
            'Title',
            'Priority',
            'Channels',
            'Status',
            'Sent At',
            'Delivery Status',
        ];

        const rows = report.notifications.map((n: any) => [
            n.id,
            n.type,
            n.title,
            n.priority,
            n.channels.join(', '),
            n.status,
            n.sentAt,
            JSON.stringify(n.deliveryStatus),
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map((row: string[]) => row.join(',')),
        ].join('\n');

        return csvContent;
    }

    // ðŸŽ¯ MÃ©todos de Prueba
    async testNotificationDelivery(userId: string): Promise<{
        success: boolean;
        results: Array<{
            channel: NotificationChannel;
            status: string;
            message?: string;
        }>;
    }> {
        const testResults: Array<{
            channel: NotificationChannel;
            status: string;
            message?: string;
        }> = [];

        // Test Push
        try {
            const subscription = this.pushSubscriptions.get(userId);
            if (subscription) {
                await webpush.sendNotification(subscription, JSON.stringify({
                    title: 'Test Notification',
                    body: 'This is a test push notification',
                }));
                testResults.push({ channel: NotificationChannel.PUSH, status: 'success' });
            } else {
                testResults.push({ channel: NotificationChannel.PUSH, status: 'skipped', message: 'No subscription' });
            }
        } catch (error) {
            testResults.push({ channel: NotificationChannel.PUSH, status: 'failed', message: error.message });
        }

        // Test Email
        try {
            const user = await this.usersService.findById(userId);
            if (user?.email) {
                await this.emailTransporter.sendMail({
                    from: 'test@emocare.ai',
                    to: user.email,
                    subject: 'Test Email',
                    text: 'This is a test email',
                });
                testResults.push({ channel: NotificationChannel.EMAIL, status: 'success' });
            } else {
                testResults.push({ channel: NotificationChannel.EMAIL, status: 'skipped', message: 'No email' });
            }
        } catch (error) {
            testResults.push({ channel: NotificationChannel.EMAIL, status: 'failed', message: error.message });
        }

        // Test SMS
        try {
            const user = await this.usersService.findById(userId);
            if (user?.phone && this.twilioClient) {
                await this.twilioClient.messages.create({
                    body: 'Test SMS from EmoCare',
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: user.phone,
                });
                testResults.push({ channel: NotificationChannel.SMS, status: 'success' });
            } else {
                testResults.push({ channel: NotificationChannel.SMS, status: 'skipped', message: 'No phone or Twilio not configured' });
            }
        } catch (error) {
            testResults.push({ channel: NotificationChannel.SMS, status: 'failed', message: error.message });
        }

        // Test In-App
        try {
            this.eventEmitter.emit('notification.in_app', {
                userId,
                notification: {
                    id: 'test',
                    type: NotificationType.SYSTEM,
                    title: 'Test In-App',
                    message: 'This is a test in-app notification',
                    timestamp: new Date(),
                    read: false,
                },
            });
            testResults.push({ channel: NotificationChannel.IN_APP, status: 'success' });
        } catch (error) {
            testResults.push({ channel: NotificationChannel.IN_APP, status: 'failed', message: error.message });
        }

        return {
            success: testResults.some(r => r.status === 'success'),
            results: testResults,
        };
    }

    // ðŸ¥ Health Check
    async healthCheck(): Promise<{
        status: string;
        components: {
            database: string;
            email: string;
            sms: string;
            push: string;
            queue: string;
        };
        metrics: {
            pushSubscriptions: number;
            queueSize: number;
            lastHourSent: number;
        };
        timestamp: Date;
    }> {
        try {
            const [
                dbStatus,
                emailStatus,
                smsStatus,
                pushStatus,
                queueStatus,
                lastHourCount,
            ] = await Promise.all([
                this.checkDatabaseHealth(),
                this.checkEmailHealth(),
                this.checkSMSHealth(),
                this.checkPushHealth(),
                this.getQueueStatus(),
                this.notificationModel.countDocuments({
                    sentAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) },
                }),
            ]);

            return {
                status: 'healthy',
                components: {
                    database: dbStatus,
                    email: emailStatus,
                    sms: smsStatus,
                    push: pushStatus,
                    queue: queueStatus.error ? 'disconnected' : 'connected',
                },
                metrics: {
                    pushSubscriptions: this.pushSubscriptions.size,
                    queueSize: queueStatus.waiting || 0,
                    lastHourSent: lastHourCount,
                },
                timestamp: new Date(),
            };

        } catch (error) {
            return {
                status: 'unhealthy',
                components: {
                    database: 'error',
                    email: 'error',
                    sms: 'error',
                    push: 'error',
                    queue: 'error',
                },
                metrics: {
                    pushSubscriptions: 0,
                    queueSize: 0,
                    lastHourSent: 0,
                },
                timestamp: new Date(),
            };
        }
    }

    private async checkDatabaseHealth(): Promise<string> {
        try {
            await this.notificationModel.findOne().lean();
            return 'connected';
        } catch (error) {
            return 'disconnected';
        }
    }

    private async checkEmailHealth(): Promise<string> {
        try {
            await this.emailTransporter.verify();
            return 'connected';
        } catch (error) {
            return 'disconnected';
        }
    }

    private async checkSMSHealth(): Promise<string> {
        if (!this.twilioClient) {
            return 'not_configured';
        }

        try {
            // VerificaciÃ³n simple de Twilio
            await this.twilioClient.api.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
            return 'connected';
        } catch (error) {
            return 'disconnected';
        }
    }

    private async checkPushHealth(): Promise<string> {
        if (!this.VAPID_KEYS.publicKey || !this.VAPID_KEYS.privateKey) {
            return 'not_configured';
        }

        try {
            // Intentar generar una clave de prueba
            const testSubscription = {
                endpoint: 'https://fcm.googleapis.com/fcm/send/test',
                keys: {
                    p256dh: 'test',
                    auth: 'test',
                },
            };

            await webpush.sendNotification(testSubscription, 'test', {
                TTL: 0,
            }).catch(() => {
                // Se espera error, solo queremos verificar que webpush estÃ¡ inicializado
            });

            return 'configured';
        } catch (error) {
            return 'error';
        }
    }

    // ðŸ”§ MÃ©todos de Mantenimiento
    async retryFailedNotifications(): Promise<{ retried: number; errors: string[] }> {
        const errors: string[] = [];
        let retried = 0;

        try {
            const failedNotifications = await this.notificationModel
                .find({
                    status: NotificationStatus.FAILED,
                    retryCount: { $lt: 3 },
                    nextRetryAt: { $lte: new Date() },
                })
                .limit(50)
                .exec();

            for (const notification of failedNotifications) {
                try {
                    const results = await this.deliverNotification(notification);

                    const successCount = results.filter(r =>
                        r.status === 'sent' || r.status === 'delivered'
                    ).length;

                    if (successCount > 0) {
                        await this.notificationModel.findByIdAndUpdate(notification._id, {
                            status: NotificationStatus.SENT,
                            retryCount: (notification.retryCount || 0) + 1,
                            error: null,
                        });
                        retried++;
                    } else {
                        await this.notificationModel.findByIdAndUpdate(notification._id, {
                            retryCount: (notification.retryCount || 0) + 1,
                            nextRetryAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutos
                        });
                    }

                } catch (error) {
                    errors.push(`Notification ${notification.notificationId}: ${error.message}`);
                }
            }

            return { retried, errors };

        } catch (error) {
            this.logger.error('Error retrying failed notifications:', error);
            return { retried: 0, errors: [error.message] };
        }
    }

    async cleanupOldData(maxAgeDays: number = 90): Promise<{ deleted: number }> {
        try {
            const cutoffDate = new Date(Date.now() - maxAgeDays * 24 * 60 * 60 * 1000);

            const result = await this.notificationModel.deleteMany({
                sentAt: { $lt: cutoffDate },
                archived: true,
            });

            this.logger.log(`Datos antiguos limpiados: ${result.deletedCount} notificaciones`);

            return { deleted: result.deletedCount };

        } catch (error) {
            this.logger.error('Error limpiando datos antiguos:', error);
            return { deleted: 0 };
        }
    }

    // ðŸŽ MÃ©todos de Utilidad
    async getNotificationTemplates(): Promise<Array<{
        id: string;
        type: NotificationType;
        title: string;
        message: string;
        defaultChannels: NotificationChannel[];
        defaultPriority: NotificationPriority;
        variables: string[];
    }>> {
        return [
            {
                id: 'welcome',
                type: NotificationType.SYSTEM,
                title: 'Â¡Bienvenido a EmoCare!',
                message: 'Gracias por unirte a nuestra comunidad. Estamos aquÃ­ para apoyarte en tu bienestar emocional.',
                defaultChannels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
                defaultPriority: NotificationPriority.NORMAL,
                variables: ['user_name'],
            },
            {
                id: 'wellness_reminder',
                type: NotificationType.REMINDER,
                title: 'Recordatorio de Bienestar',
                message: 'Es hora de tu check-in diario. Â¿CÃ³mo te sientes hoy?',
                defaultChannels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
                defaultPriority: NotificationPriority.NORMAL,
                variables: [],
            },
            {
                id: 'achievement_unlocked',
                type: NotificationType.ACHIEVEMENT,
                title: 'ðŸŽ‰ Â¡Logro Desbloqueado!',
                message: 'Has completado 7 dÃ­as consecutivos. Â¡Sigue asÃ­!',
                defaultChannels: [NotificationChannel.PUSH, NotificationChannel.IN_APP],
                defaultPriority: NotificationPriority.NORMAL,
                variables: ['achievement_name', 'streak_days'],
            },
            {
                id: 'emergency_wellness',
                type: NotificationType.EMERGENCY,
                title: 'ðŸš¨ AtenciÃ³n: Bienestar CrÃ­tico',
                message: 'Hemos detectado que podrÃ­as necesitar apoyo inmediato. Estamos aquÃ­ para ayudarte.',
                defaultChannels: [
                    NotificationChannel.PUSH,
                    NotificationChannel.SMS,
                    NotificationChannel.EMAIL,
                    NotificationChannel.IN_APP,
                ],
                defaultPriority: NotificationPriority.URGENT,
                variables: ['emergency_type', 'resources'],
            },
        ];
    }

    async previewNotification(templateId: string, variables: Record<string, any>): Promise<{
        title: string;
        message: string;
        channels: NotificationChannel[];
        priority: NotificationPriority;
    }> {
        const templates = await this.getNotificationTemplates();
        const template = templates.find(t => t.id === templateId);

        if (!template) {
            throw new NotFoundException(`Template ${templateId} no encontrado`);
        }

        // Reemplazar variables
        let title = template.title;
        let message = template.message;

        Object.entries(variables).forEach(([key, value]) => {
            const placeholder = `{{${key}}}`;
            title = title.replace(new RegExp(placeholder, 'g'), value);
            message = message.replace(new RegExp(placeholder, 'g'), value);
        });

        return {
            title,
            message,
            channels: template.defaultChannels,
            priority: template.defaultPriority,
        };
    }
}
