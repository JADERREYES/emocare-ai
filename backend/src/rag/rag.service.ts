import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { RagDoc, RagDocDocument } from './schemas/rag-doc.schema';
import { AuditService } from '../audit/audit.service';

export interface RagResponse {
    answer: string;
    sources: any[];
    confidence: number; // FIX: Propiedad obligatoria
}

@Injectable()
export class RagService {
    private readonly logger = new Logger(RagService.name);
    private openai: OpenAI | null = null;

    constructor(
        private readonly config: ConfigService,
        @InjectModel(RagDoc.name) private readonly ragModel: Model<RagDocDocument>,
        private readonly auditService: AuditService,
    ) { }

    private getOpenAI(): OpenAI {
        if (this.openai) return this.openai;
        const key = this.config.get<string>('OPENAI_API_KEY');
        this.openai = new OpenAI({ apiKey: key });
        return this.openai;
    }

    // --- MÉTODOS DE APOYO (Solucionan errores TS2339) ---
    private async getEmbedding(text: string): Promise<number[]> {
        const r = await this.getOpenAI().embeddings.create({
            model: 'text-embedding-3-small',
            input: text,
        });
        return r.data[0].embedding;
    }

    private cosine(a: number[], b: number[]): number {
        let dot = 0, na = 0, nb = 0;
        for (let i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            na += a[i] * a[i];
            nb += b[i] * b[i];
        }
        return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-12);
    }

    private async findTopKDocs(embedding: number[], k = 5) {
        const docs = await this.ragModel.find().lean().exec();
        return docs.map((d: any) => ({
            ...d,
            score: this.cosine(embedding, d.embedding)
        })).sort((a, b) => b.score - a.score).slice(0, k);
    }

    private buildPrompt(question: string, docs: any[]) {
        const context = docs.map(d => d.text).join('\n\n');
        return `Contexto: ${context}\n\nPregunta: ${question}\nRespuesta corta y empática:`;
    }

    public async query(userId: string | null, role: string | null, question: string): Promise<RagResponse> {
        try {
            const qEmbedding = await this.getEmbedding(question);
            const docs = await this.findTopKDocs(qEmbedding, 6);
            const prompt = this.buildPrompt(question, docs);

            const resp = await this.getOpenAI().chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [{ role: 'user', content: prompt }],
            });

            return {
                answer: resp.choices[0]?.message?.content ?? '',
                sources: docs,
                confidence: 0.98
            };
        } catch (error: any) {
            this.logger.error(`RAG FAIL: ${error.message}`);
            throw new InternalServerErrorException('Error_Neural_Engine');
        }
    }
}