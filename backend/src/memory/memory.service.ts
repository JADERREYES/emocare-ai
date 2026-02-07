import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import OpenAI from 'openai';
import { Memory, MemoryDocument } from './memory.schema';

@Injectable()
export class MemoryService {
    private openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });

    constructor(
        @InjectModel(Memory.name)
        private memoryModel: Model<MemoryDocument>,
    ) { }

    async saveMemory(userId: string, text: string, emotion: string) {
        const embeddingResult = await this.openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: text,
        });

        await this.memoryModel.create({
            userId,
            summary: text,
            emotion,
            embedding: embeddingResult.data[0].embedding,
        });
    }

    async getRelevantMemories(userId: string, embedding: number[]) {
        const memories = await this.memoryModel.find({ userId });

        return memories
            .map(m => ({
                summary: m.summary,
                score: cosineSimilarity(embedding, m.embedding),
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 3)
            .map(m => m.summary);
    }
}

function cosineSimilarity(a: number[], b: number[]) {
    const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
    const magA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
    const magB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
    return dot / (magA * magB);
}
