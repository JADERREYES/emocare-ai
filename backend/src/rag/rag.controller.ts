import { Controller, Post, Body, Req } from '@nestjs/common';
import { RagService } from './rag.service';
import { AuditService } from '../audit/audit.service';

@Controller('rag')
export class RagController {
    constructor(
        private readonly ragService: RagService,
        private readonly auditService: AuditService,
    ) { }

    @Post('query')
    async query(@Body('question') question: string, @Req() req: any) {
        const result = await this.ragService.query(req.user?.id ?? null, req.user?.role ?? null, question);;

        await this.auditService.log({
            action: 'RAG_QUERY',
            userId: req.user?.id ?? 'anonymous',
            role: req.user?.role ?? 'user',
            resource: 'RAG',
            ip: req.ip,
            metadata: {
                confidence: result.confidence,
                sources: result.sources,
            },
        });

        return result;
    }
}
