import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog } from './schemas/audit-log.schema';

@Injectable()
export class AuditService {
    constructor(@InjectModel(AuditLog.name) private auditModel: Model<AuditLog>) { }

    // Renombramos a 'log' para que coincida con lo que llaman los controladores
    async log(data: { userId?: string; action: string; resource: string; metadata?: any; role?: string; ip?: string }) {
        return this.auditModel.create({
            actorId: data.userId ?? 'anonymous',
            action: data.action,
            resource: data.resource,
            role: data.role ?? 'user',
            ip: data.ip ?? '127.0.0.1',
            metadata: data.metadata ?? {},
            // No incluimos 'timestamp' manualmente si el esquema tiene { timestamps: true }
        });
    }
}