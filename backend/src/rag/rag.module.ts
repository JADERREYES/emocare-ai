// backend/src/rag/rag.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RagService } from './rag.service';
import { RagDoc, RagDocSchema } from './schemas/rag-doc.schema';
import { AuditModule } from '../audit/audit.module'; // para inyectar AuditService
import { ConfigModule } from '@nestjs/config';

@Module({
    imports: [
        ConfigModule,
        MongooseModule.forFeature([{ name: RagDoc.name, schema: RagDocSchema }]),
        AuditModule,
    ],
    providers: [RagService],
    exports: [RagService],
})
export class RagModule { }
