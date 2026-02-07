// backend/src/content/content.service.ts
import {
    Injectable,
    Logger,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { v4 as uuidv4 } from 'uuid';

import { UsersService } from '../users/users.service';
import {
    ContentItem,
    ContentItemDocument,
    ContentType,
    ContentDifficulty,
    ContentStatus,
    ContentStats,
    ContentStep
} from './schemas/content.schema';

interface ContentFilters {
    search?: string;
    type?: ContentType;
    difficulty?: ContentDifficulty;
    status?: ContentStatus;
    tags?: string[];
    emotions?: string[];
    wellnessRange?: string;
    ageRange?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

interface ContentAnalytics {
    totalContent: number;
    byType: Record<ContentType, number>;
    byDifficulty: Record<ContentDifficulty, number>;
    byStatus: Record<ContentStatus, number>;
    popularContent: ContentItemDocument[];
    topPerforming: ContentItemDocument[];
    engagementMetrics: any;
    completionMetrics: any;
}

interface ContentRecommendation {
    content: ContentItemDocument;
    score: number;
    reasons: string[];
    matchFactors: any;
}

@Injectable()
export class ContentService {
    private readonly logger = new Logger(ContentService.name);

    constructor(
        @InjectModel(ContentItem.name) private contentModel: Model<ContentItemDocument>,
        private usersService: UsersService,
        private eventEmitter: EventEmitter2,
    ) { }

    // 📚 CRUD Operations
    async findAll(filters: ContentFilters = {}): Promise<{
        content: ContentItemDocument[];
        total: number;
        page: number;
        limit: number;
    }> {
        const page = filters.limit ? Math.floor((filters.offset || 0) / (filters.limit || 1)) + 1 : 1;
        const limit = filters.limit || 20;
        const offset = filters.offset || 0;

        const query = this.buildContentQuery(filters);
        const sort = this.buildContentSort(filters);

        const [content, total] = await Promise.all([
            this.contentModel
                .find(query)
                .sort(sort)
                .skip(offset)
                .limit(limit)
                .lean()
                .exec(),
            this.contentModel.countDocuments(query),
        ]);

        return {
            content: content as unknown as ContentItemDocument[],
            total,
            page,
            limit,
        };
    }

    async findById(id: string): Promise<ContentItemDocument> {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid content ID format');
        }

        const content = await this.contentModel
            .findById(id)
            .lean()
            .exec();

        if (!content) {
            throw new NotFoundException(`Content with ID ${id} not found`);
        }

        // Incrementar vistas
        await this.incrementViews(id);

        return content as unknown as ContentItemDocument;
    }

    async findByContentId(contentId: string): Promise<ContentItemDocument | null> {
        const content = await this.contentModel
            .findOne({ contentId })
            .lean()
            .exec();
        return content as unknown as ContentItemDocument | null;
    }

    async create(contentData: Partial<ContentItem>): Promise<ContentItemDocument> {
        try {
            // Validar datos requeridos
            if (!contentData.title || !contentData.type) {
                throw new BadRequestException('Title and type are required');
            }

            // Generar contentId único
            const contentId = uuidv4();

            // Crear contenido
            const content = await this.contentModel.create({
                ...contentData,
                contentId,
                stats: {
                    views: 0,
                    completions: 0,
                    shares: 0,
                    saves: 0,
                    avgRating: 0,
                    avgCompletionTime: 0,
                    satisfactionScore: 0,
                    completionRate: 0,
                    ...contentData.stats,
                },
                metadata: {
                    authorId: contentData.metadata?.authorId || 'system',
                    reviewerId: contentData.metadata?.reviewerId,
                    publishedBy: contentData.metadata?.publishedBy,
                    source: contentData.metadata?.source || 'internal',
                    license: contentData.metadata?.license || 'proprietary',
                    version: contentData.metadata?.version || '1.0.0',
                    lastReviewed: contentData.metadata?.lastReviewed || new Date(),
                    nextReview: contentData.metadata?.nextReview || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
                    ...contentData.metadata,
                },
                status: contentData.status || ContentStatus.DRAFT,
                createdAt: new Date(),
                updatedAt: new Date(),
            });

            // Emitir evento
            this.eventEmitter.emit('content.created', {
                contentId: content.contentId,
                type: content.type,
                title: content.title,
                authorId: content.metadata.authorId,
            });

            this.logger.log(`Content created: ${content.title} (${content.contentId})`);

            return content;

        } catch (error) {
            this.logger.error('Error creating content:', error);
            throw error;
        }
    }

async update(id: string, updateData: any): Promise<ContentItem> {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid content ID format');
        }

        const existing = await this.contentModel.findById(id);
        if (!existing) {
            throw new NotFoundException(`Content with ID ${id} not found`);
        }

        // Si se cambia el estado a PUBLISHED, verificar requisitos
        if (updateData.status === ContentStatus.PUBLISHED && existing.status !== ContentStatus.PUBLISHED) {
            this.validatePublishingRequirements(existing);
        }

        // Actualizar versión si hay cambios significativos
        const hasSignificantChanges = this.hasSignificantChanges(existing, updateData);
        const metadataUpdate: any = {};

        if (hasSignificantChanges) {
            metadataUpdate.version = this.incrementVersion(existing.metadata?.version || '1.0.0');
            metadataUpdate.lastReviewed = new Date();
            metadataUpdate.nextReview = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        }

        const content = await this.contentModel
            .findByIdAndUpdate(id, {
                ...updateData,
                metadata: {
                    ...existing.metadata,
                    ...updateData.metadata,
                    ...metadataUpdate,
                },
                updatedAt: new Date(),
            }, { new: true })
            .exec();

        if (!content) {
            throw new NotFoundException(`Content with ID ${id} not found`);
        }

        // Emitir evento
        this.eventEmitter.emit('content.updated', {
            contentId: content.contentId,
            type: content.type,
            title: content.title,
            changes: Object.keys(updateData),
        });

        this.logger.log(`Content updated: ${content.title} (${content.contentId})`);

        return content;
    }

    async delete(id: string): Promise<{ success: boolean; message: string }> {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid content ID format');
        }

        const content = await this.contentModel.findById(id);
        if (!content) {
            throw new NotFoundException(`Content with ID ${id} not found`);
        }

        // Soft delete: cambiar estado a archived
        await this.contentModel.findByIdAndUpdate(id, {
            status: ContentStatus.ARCHIVED,
            archivedAt: new Date(),
            updatedAt: new Date(),
        });

        this.eventEmitter.emit('content.archived', {
            contentId: content.contentId,
            title: content.title,
            archivedBy: 'system',
        });

        this.logger.log(`Content archived: ${content.title} (${content.contentId})`);

        return {
            success: true,
            message: 'Content successfully archived',
        };
    }

    // 🎯 Content Publishing
    async publishContent(id: string): Promise<ContentItemDocument> {
        const content = await this.findById(id);

        if (content.status === ContentStatus.PUBLISHED) {
            throw new BadRequestException('Content is already published');
        }

        // Validar requisitos de publicación
        this.validatePublishingRequirements(content);

        return this.update(id, {
            status: ContentStatus.PUBLISHED,
            metadata: {
                ...content.metadata,
                publishedBy: 'system',
                publishedAt: new Date(),
            },
        });
    }

    async unpublishContent(id: string): Promise<ContentItemDocument> {
        return this.update(id, {
            status: ContentStatus.HIDDEN,
            metadata: {
                publishedBy: undefined,
                unpublishedAt: new Date(),
                unpublishedBy: 'system',
            },
        });
    }

    async schedulePublishing(id: string, publishAt: Date): Promise<ContentItemDocument> {
        if (publishAt <= new Date()) {
            throw new BadRequestException('Publish date must be in the future');
        }

        return this.update(id, {
            status: ContentStatus.SCHEDULED,
            scheduling: {
                publishAt: publishAt,
                timezone: 'UTC',
            },
        });
    }

    // 📊 Content Analytics
    async getContentAnalytics(): Promise<ContentAnalytics> {
        const [
            totalContent,
            byType,
            byDifficulty,
            byStatus,
            popularContent,
            topPerforming,
        ] = await Promise.all([
            this.contentModel.countDocuments(),
            this.contentModel.aggregate([
                { $group: { _id: '$type', count: { $sum: 1 } } },
            ]),
            this.contentModel.aggregate([
                { $group: { _id: '$difficulty', count: { $sum: 1 } } },
            ]),
            this.contentModel.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            this.contentModel
                .find({ status: ContentStatus.PUBLISHED })
                .sort({ 'stats.views': -1 })
                .limit(10)
                .lean()
                .exec(),
            this.contentModel
                .find({ status: ContentStatus.PUBLISHED })
                .sort({ 'stats.completionRate': -1 })
                .limit(10)
                .lean()
                .exec(),
        ]);

        const typeDistribution: Record<ContentType, number> = byType.reduce((acc, curr) => {
            acc[curr._id as ContentType] = curr.count;
            return acc;
        }, {} as Record<ContentType, number>);

        const difficultyDistribution: Record<ContentDifficulty, number> = byDifficulty.reduce((acc, curr) => {
            acc[curr._id as ContentDifficulty] = curr.count;
            return acc;
        }, {} as Record<ContentDifficulty, number>);

        const statusDistribution: Record<ContentStatus, number> = byStatus.reduce((acc, curr) => {
            acc[curr._id as ContentStatus] = curr.count;
            return acc;
        }, {} as Record<ContentStatus, number>);

        // Calcular métricas de engagement
        const engagementMetrics = await this.calculateEngagementMetrics();
        const completionMetrics = await this.calculateCompletionMetrics();

        return {
            totalContent,
            byType: typeDistribution,
            byDifficulty: difficultyDistribution,
            byStatus: statusDistribution,
popularContent: popularContent as unknown as ContentItem[],
            topPerforming: topPerforming as unknown as ContentItemDocument[],
            engagementMetrics,
            completionMetrics,
        };
    }

    private async calculateEngagementMetrics(): Promise<any> {
        const result = await this.contentModel.aggregate([
            {
                $match: { status: ContentStatus.PUBLISHED },
            },
            {
                $group: {
                    _id: null,
                    totalViews: { $sum: '$stats.views' },
                    totalShares: { $sum: '$stats.shares' },
                    totalSaves: { $sum: '$stats.saves' },
                    avgViews: { $avg: '$stats.views' },
                    avgShares: { $avg: '$stats.shares' },
                    avgSaves: { $avg: '$stats.saves' },
                    avgRating: { $avg: '$stats.avgRating' },
                },
            },
        ]);

        return result[0] || {
            totalViews: 0,
            totalShares: 0,
            totalSaves: 0,
            avgViews: 0,
            avgShares: 0,
            avgSaves: 0,
            avgRating: 0,
        };
    }

    private async calculateCompletionMetrics(): Promise<any> {
        const result = await this.contentModel.aggregate([
            {
                $match: {
                    status: ContentStatus.PUBLISHED,
                    'stats.views': { $gt: 0 },
                },
            },
            {
                $group: {
                    _id: null,
                    totalCompletions: { $sum: '$stats.completions' },
                    totalViews: { $sum: '$stats.views' },
                    avgCompletionRate: { $avg: '$stats.completionRate' },
                    avgCompletionTime: { $avg: '$stats.avgCompletionTime' },
                    avgSatisfaction: { $avg: '$stats.satisfactionScore' },
                },
            },
        ]);

        const data = result[0] || {
            totalCompletions: 0,
            totalViews: 0,
            avgCompletionRate: 0,
            avgCompletionTime: 0,
            avgSatisfaction: 0,
        };

        return {
            ...data,
            overallCompletionRate: data.totalViews > 0 ? (data.totalCompletions / data.totalViews) * 100 : 0,
        };
    }

    // 🎯 Content Recommendations
    async getPersonalizedRecommendations(
        userId: string,
        options: {
            limit?: number;
            contentType?: ContentType;
            excludeCompleted?: boolean;
            maxDuration?: number;
        } = {}
    ): Promise<ContentRecommendation[]> {
        const {
            limit = 10,
            contentType,
            excludeCompleted = true,
            maxDuration,
        } = options;

        try {
            // Obtener información del usuario
            const user = await this.usersService.findById(userId);
            if (!user) {
                throw new NotFoundException(`User ${userId} not found`);
            }

            // Obtener historial del usuario (en producción)
            const userHistory = await this.getUserContentHistory(userId);
            const completedContent = excludeCompleted ? userHistory.completed.map((c: any) => c.contentId) : [];

            // Construir query de recomendación
            const query = this.buildRecommendationQuery(user, {
                contentType,
                excludeIds: completedContent,
                maxDuration,
            });

            // Obtener contenido candidato
            const candidateContent = await this.contentModel
                .find(query)
                .limit(50) // Obtener más para filtrar
                .lean()
                .exec();

            // Calcular puntuaciones para cada candidato
            const recommendations = candidateContent
                .map(content => this.calculateRecommendationScore(content as unknown as ContentItemDocument, user, userHistory))
                .sort((a, b) => b.score - a.score)
                .slice(0, limit);

            // Emitir evento de recomendación
            this.eventEmitter.emit('content.recommended', {
                userId,
                recommendations: recommendations.map(r => ({
                    contentId: r.content.contentId,
                    score: r.score,
                    type: r.content.type,
                })),
            });

            return recommendations;

        } catch (error) {
            this.logger.error(`Error generating recommendations for user ${userId}:`, error);
            return await this.getFallbackRecommendations(limit, contentType);
        }
    }

    private buildRecommendationQuery(
        user: any,
        options: {
            contentType?: ContentType;
            excludeIds?: string[];
            maxDuration?: number;
        }
    ): any {
        const query: any = {
            status: ContentStatus.PUBLISHED,
        };

        if (options.contentType) {
            query.type = options.contentType;
        }

        if (options.excludeIds && options.excludeIds.length > 0) {
            query.contentId = { $nin: options.excludeIds };
        }

        if (options.maxDuration) {
            query.duration = { $lte: options.maxDuration };
        }

        // Filtrar por audiencia objetivo
        if (user.age) {
            query['targetAudience.minAge'] = { $lte: user.age };
            query['targetAudience.maxAge'] = { $gte: user.age };
        }

        if (user.gender && user.gender !== 'not_specified') {
            query['targetAudience.genders'] = { $in: [user.gender, 'all'] };
        }

        // Filtrar por rango de wellness
        query['targetAudience.wellnessRange.min'] = { $lte: user.wellnessScore };
        query['targetAudience.wellnessRange.max'] = { $gte: user.wellnessScore };

        // Incluir contenido para emociones actuales
        if (user.emotionalState) {
            query.$or = [
                { emotions: { $in: [user.emotionalState] } },
                { emotions: { $size: 0 } }, // Contenido sin emociones específicas
            ];
        }

        return query;
    }

    private calculateRecommendationScore(
        content: ContentItemDocument,
        user: any,
        userHistory: any
    ): ContentRecommendation {
        let score = 0;
        const reasons: string[] = [];
        const matchFactors: any = {};

        // 1. Match con intereses del usuario (20%)
        if (user.interests && content.tags) {
            const interestMatches = content.tags.filter(tag =>
                user.interests.includes(tag)
            ).length;

            if (interestMatches > 0) {
                score += interestMatches * 5;
                reasons.push(`Matches ${interestMatches} of your interests`);
                matchFactors.interests = interestMatches;
            }
        }

        // 2. Match con condiciones del usuario (15%)
        if (user.conditions && content.targetAudience?.conditions) {
            const conditionMatches = user.conditions.filter((condition: string) =>
                content.targetAudience.conditions.includes(condition)
            ).length;

            if (conditionMatches > 0) {
                score += conditionMatches * 3;
                reasons.push(`Addresses ${conditionMatches} of your conditions`);
                matchFactors.conditions = conditionMatches;
            }
        }

        // 3. Nivel de dificultad apropiado (15%)
        const difficultyScore = this.calculateDifficultyScore(content.difficulty, user.wellnessScore);
        score += difficultyScore;
        reasons.push(`Appropriate difficulty level`);
        matchFactors.difficulty = {
            content: content.difficulty,
            userWellness: user.wellnessScore,
            score: difficultyScore,
        };

        // 4. Popularidad y rating (20%)
        const popularityScore = (content.stats.avgRating * 2) + (content.stats.completionRate / 10);
        score += popularityScore;
        reasons.push(`High quality content (rating: ${content.stats.avgRating.toFixed(1)})`);
        matchFactors.popularity = {
            rating: content.stats.avgRating,
            completionRate: content.stats.completionRate,
            score: popularityScore,
        };

        // 5. Duración apropiada (10%)
        const durationScore = this.calculateDurationScore(content.duration, user.totalMinutes || 0);
        score += durationScore;
        reasons.push(`Appropriate duration`);
        matchFactors.duration = {
            content: content.duration,
            userExperience: user.totalMinutes || 0,
            score: durationScore,
        };

        // 6. Novedad para el usuario (10%)
        const noveltyScore = userHistory.viewed.includes(content.contentId) ? 0 : 10;
        score += noveltyScore;
        if (noveltyScore > 0) {
            reasons.push('New content for you');
        }
        matchFactors.novelty = noveltyScore;

        // 7. Personalidad AI preferida (10%)
        const personalityScore = user.preferences?.aiPersonality === content.aiConfig?.personality ? 10 : 5;
        score += personalityScore;
        reasons.push(`Matches your preferred AI style`);
        matchFactors.personality = personalityScore;

        return {
            content,
            score: Math.min(100, score), // Normalizar a 100
            reasons,
            matchFactors,
        };
    }

    private calculateDifficultyScore(difficulty: ContentDifficulty, wellnessScore: number): number {
        const difficultyWeights: Record<ContentDifficulty, number> = {
            [ContentDifficulty.BEGINNER]: 30,
            [ContentDifficulty.INTERMEDIATE]: 50,
            [ContentDifficulty.ADVANCED]: 70,
        };

        const targetDifficulty = difficultyWeights[difficulty] || 50;
        const difference = Math.abs(wellnessScore - targetDifficulty);

        if (difference <= 10) return 15; // Perfect match
        if (difference <= 20) return 10; // Good match
        if (difference <= 30) return 5;  // Acceptable match
        return 0; // Poor match
    }

    private calculateDurationScore(contentDuration: number, userExperience: number): number {
        // Usuarios con más experiencia pueden manejar contenido más largo
        const experienceLevel = Math.min(userExperience / 1000, 1); // Normalizar
        const idealDuration = 10 + (experienceLevel * 20); // 10-30 minutos

        const difference = Math.abs(contentDuration - idealDuration);

        if (difference <= 5) return 10; // Perfect duration
        if (difference <= 10) return 7;  // Good duration
        if (difference <= 15) return 4;  // Acceptable duration
        return 0; // Poor duration
    }

    private async getUserContentHistory(userId: string): Promise<{
        viewed: string[];
        completed: Array<{ contentId: string; timestamp: Date; rating?: number }>;
        saved: string[];
    }> {
        // En producción, esto vendría de una colección de historial
        // Por ahora, retornar datos simulados
        return {
            viewed: [],
            completed: [],
            saved: [],
        };
    }

    private async getFallbackRecommendations(limit: number, contentType?: ContentType): Promise<ContentRecommendation[]> {
        // Recomendaciones por defecto basadas en contenido popular
        const query: any = {
            status: ContentStatus.PUBLISHED,
            featured: true,
        };

        if (contentType) {
            query.type = contentType;
        }

        const content = await this.contentModel
            .find(query)
            .sort({ 'stats.completionRate': -1 })
            .limit(limit)
            .lean()
            .exec();

        return content.map(c => ({
            content: c as unknown as ContentItemDocument,
            score: 80, // Score por defecto
            reasons: ['Featured content', 'High completion rate'],
            matchFactors: { fallback: true },
        }));
    }

    // 🎯 Content Interaction
    async recordContentInteraction(
        userId: string,
        contentId: string,
        interaction: 'view' | 'start' | 'complete' | 'save' | 'share' | 'rate',
        data?: any
    ): Promise<void> {
        try {
            const content = await this.findByContentId(contentId);
            if (!content) {
                throw new NotFoundException(`Content ${contentId} not found`);
            }

            const update: any = {};
            const now = new Date();

            switch (interaction) {
                case 'view':
                    update['stats.views'] = (content.stats.views || 0) + 1;
                    break;

                case 'start':
                    update['stats.starts'] = (content.stats.starts || 0) + 1;
                    break;

                case 'complete':
                    update['stats.completions'] = (content.stats.completions || 0) + 1;
                    if (data?.duration) {
                        // Actualizar tiempo promedio de completación
                        const currentAvg = content.stats.avgCompletionTime || 0;
                        const totalCompletions = content.stats.completions || 0;
                        update['stats.avgCompletionTime'] =
                            ((currentAvg * totalCompletions) + data.duration) / (totalCompletions + 1);
                    }

                    // Actualizar tasa de completación
                    if (content.stats.views > 0) {
                        update['stats.completionRate'] =
                            ((content.stats.completions || 0) + 1) / content.stats.views * 100;
                    }
                    break;

                case 'save':
                    update['stats.saves'] = (content.stats.saves || 0) + 1;
                    break;

                case 'share':
                    update['stats.shares'] = (content.stats.shares || 0) + 1;
                    break;

                case 'rate':
                    if (data?.rating && data.rating >= 1 && data.rating <= 5) {
                        // Actualizar rating promedio
                        const currentAvg = content.stats.avgRating || 0;
                        const totalRatings = content.stats.totalRatings || 0;
                        update['stats.avgRating'] =
                            ((currentAvg * totalRatings) + data.rating) / (totalRatings + 1);
                        update['stats.totalRatings'] = totalRatings + 1;

                        if (data.feedback) {
                            // Agregar review
                            update.$push = {
                                reviews: {
                                    userId,
                                    rating: data.rating,
                                    comment: data.feedback,
                                    timestamp: now,
                                    helpful: 0,
                                },
                            };
                        }
                    }
                    break;
            }

            // Actualizar contenido
            await this.contentModel.updateOne(
                { contentId },
                { $set: update, $setOnInsert: { updatedAt: now } }
            );

            // Emitir evento
            this.eventEmitter.emit('content.interaction', {
                userId,
                contentId,
                interaction,
                data,
                timestamp: now,
            });

            // Actualizar métricas del usuario
            if (interaction === 'complete') {
                await this.usersService.incrementInteractions(userId);

                // Posible mejora en wellness por completar contenido
                const wellnessIncrease = this.calculateWellnessIncrease(content);
                if (wellnessIncrease > 0) {
                    const user = await this.usersService.findById(userId);
                    if (user) {
                        await this.usersService.updateWellnessScore(
                            userId,
                            Math.min(100, user.wellnessScore + wellnessIncrease),
                            `content_completion: ${content.title}`
                        );
                    }
                }
            }

        } catch (error) {
            this.logger.error(`Error recording content interaction for user ${userId}:`, error);
        }
    }

    private calculateWellnessIncrease(content: ContentItemDocument): number {
        // Contenido para wellness bajo tiene mayor impacto
        const baseIncrease = 2;

        if (content.targetAudience?.wellnessRange?.max < 40) {
            return baseIncrease * 2; // Doble impacto para contenido de crisis
        }

        if (content.emotions?.includes('positive')) {
            return baseIncrease * 1.5; // Mayor impacto para contenido positivo
        }

        return baseIncrease;
    }

    private async incrementViews(contentId: string): Promise<void> {
        await this.contentModel.updateOne(
            { _id: new Types.ObjectId(contentId) },
            { $inc: { 'stats.views': 1 } }
        );
    }

    // 🔧 Helper Methods
    private buildContentQuery(filters: ContentFilters): any {
        const query: any = {};

        if (filters.search) {
            query.$or = [
                { title: { $regex: filters.search, $options: 'i' } },
                { description: { $regex: filters.search, $options: 'i' } },
                { tags: { $in: [new RegExp(filters.search, 'i')] } },
            ];
        }

        if (filters.type) query.type = filters.type;
        if (filters.difficulty) query.difficulty = filters.difficulty;
        if (filters.status) query.status = filters.status;
        if (filters.featured !== undefined) query.featured = filters.featured;

        if (filters.tags && filters.tags.length > 0) {
            query.tags = { $in: filters.tags };
        }

        if (filters.emotions && filters.emotions.length > 0) {
            query.emotions = { $in: filters.emotions };
        }

        if (filters.wellnessRange) {
            const [min, max] = filters.wellnessRange.split('-').map(Number);
            query['targetAudience.wellnessRange.min'] = { $lte: max };
            query['targetAudience.wellnessRange.max'] = { $gte: min };
        }

        if (filters.ageRange) {
            const [min, max] = filters.ageRange.split('-').map(Number);
            query['targetAudience.minAge'] = { $lte: max };
            query['targetAudience.maxAge'] = { $gte: min };
        }

        // Por defecto, solo mostrar contenido publicado o del usuario actual
        if (!filters.status) {
            query.$or = [
                { status: ContentStatus.PUBLISHED },
                { status: ContentStatus.SCHEDULED },
            ];
        }

        return query;
    }

    private buildContentSort(filters: ContentFilters): any {
        const sort: any = {};

        if (filters.sortBy) {
            let sortField = filters.sortBy;
            if (sortField === 'popularity') {
                sortField = 'stats.views';
            } else if (sortField === 'rating') {
                sortField = 'stats.avgRating';
            } else if (sortField === 'recent') {
                sortField = 'createdAt';
            }
            sort[sortField] = filters.sortOrder === 'asc' ? 1 : -1;
        } else {
            // Orden por defecto: featured primero, luego por fecha de creación
            sort.featured = -1;
            sort.createdAt = -1;
        }

        return sort;
    }

    private validatePublishingRequirements(content: ContentItemDocument): void {
        const errors: string[] = [];

        if (!content.title || content.title.trim().length === 0) {
            errors.push('Title is required');
        }

        if (!content.description || content.description.trim().length === 0) {
            errors.push('Description is required');
        }

        if (!content.thumbnail) {
            errors.push('Thumbnail is required');
        }

        if (content.type === ContentType.MEDITATION || content.type === ContentType.EXERCISE) {
            if (!content.mediaUrl) {
                errors.push('Media URL is required for this content type');
            }
        }

        if (content.steps && content.steps.length > 0) {
            for (let i = 0; i < content.steps.length; i++) {
                const step = content.steps[i];
                if (!step.title || !step.description) {
                    errors.push(`Step ${i + 1} is incomplete`);
                }
            }
        }

        if (errors.length > 0) {
            throw new BadRequestException(`Cannot publish content: ${errors.join(', ')}`);
        }
    }

    private hasSignificantChanges(existing: ContentItemDocument, updateData: Partial<ContentItem>): boolean {
        const significantFields = [
            'title',
            'description',
            'steps',
            'mediaUrl',
            'targetAudience',
            'aiConfig',
        ];

        return significantFields.some(field => {
            const fieldKey = field as keyof ContentItemDocument;
            return updateData[fieldKey] !== undefined &&
                JSON.stringify(updateData[fieldKey]) !== JSON.stringify(existing[fieldKey]);
        });
    }

    private incrementVersion(currentVersion: string): string {
        const parts = currentVersion.split('.');
        if (parts.length === 3) {
            const minor = parseInt(parts[2]) + 1;
            return `${parts[0]}.${parts[1]}.${minor}`;
        }
        return '1.0.1';
    }

    // 📈 Content Performance
    async getContentPerformance(contentId: string): Promise<{
        content: ContentItemDocument;
        performance: any;
        trends: any;
        userFeedback: any;
    }> {
        const content = await this.findById(contentId);

        // Calcular métricas de performance
        const performance = {
            views: content.stats.views,
            completions: content.stats.completions,
            completionRate: content.stats.completionRate,
            avgRating: content.stats.avgRating,
            satisfaction: content.stats.satisfactionScore,
            shares: content.stats.shares,
            saves: content.stats.saves,
            avgCompletionTime: content.stats.avgCompletionTime,
        };

        // Calcular tendencias (simplificado)
        const trends = {
            viewTrend: 'stable', // En producción, calcular tendencia real
            completionTrend: 'stable',
            ratingTrend: 'stable',
        };

        // Agregar feedback de usuarios
        const userFeedback = {
            totalReviews: content.reviews?.length || 0,
            recentReviews: content.reviews?.slice(-5) || [],
            averageSentiment: this.calculateAverageSentiment(content.reviews || []),
        };

        return {
            content,
            performance,
            trends,
            userFeedback,
        };
    }

    private calculateAverageSentiment(reviews: any[]): number {
        if (reviews.length === 0) return 0;

        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        return totalRating / reviews.length;
    }

    // 🚀 Batch Operations
    async bulkUpdate(ids: string[], updates: Partial<ContentItem>): Promise<{
        success: string[];
        failed: Array<{ id: string; error: string }>;
    }> {
        const success: string[] = [];
        const failed: Array<{ id: string; error: string }> = [];

        await Promise.all(
            ids.map(async (id) => {
                try {
                    await this.update(id, updates);
                    success.push(id);
                } catch (error: any) {
                    failed.push({ id, error: error.message });
                }
            })
        );

        return { success, failed };
    }

    async bulkPublish(ids: string[]): Promise<{
        published: string[];
        failed: Array<{ id: string; error: string }>;
    }> {
        const published: string[] = [];
        const failed: Array<{ id: string; error: string }> = [];

        await Promise.all(
            ids.map(async (id) => {
                try {
                    await this.publishContent(id);
                    published.push(id);
                } catch (error: any) {
                    failed.push({ id, error: error.message });
                }
            })
        );

        return { published, failed };
    }

    // 🚚 Content Import/Export
    async exportContentData(contentIds: string[]): Promise<any> {
        const content = await this.contentModel
            .find({ _id: { $in: contentIds.map(id => new Types.ObjectId(id)) } })
            .lean()
            .exec();

        return {
            exportId: `content_export_${Date.now()}`,
            exportDate: new Date(),
            totalItems: content.length,
            items: content.map(item => ({
                contentId: item.contentId,
                type: item.type,
                title: item.title,
                description: item.description,
                tags: item.tags,
                emotions: item.emotions,
                difficulty: item.difficulty,
                duration: item.duration,
                steps: item.steps,
                targetAudience: item.targetAudience,
                aiConfig: item.aiConfig,
                metadata: item.metadata,
            })),
        };
    }

    async importContentData(data: any): Promise<{
        imported: number;
        errors: Array<{ item: any; error: string }>;
    }> {
        const errors: Array<{ item: any; error: string }> = [];
        let imported = 0;

        if (!data.items || !Array.isArray(data.items)) {
            throw new BadRequestException('Invalid import data format');
        }

        for (const item of data.items) {
            try {
                // Validar item
                if (!item.title || !item.type) {
                    throw new Error('Title and type are required');
                }

                // Crear nuevo contentId
                const contentId = uuidv4();

                // Crear contenido
                await this.contentModel.create({
                    ...item,
                    contentId,
                    status: ContentStatus.DRAFT,
                    stats: {
                        views: 0,
                        completions: 0,
                        shares: 0,
                        saves: 0,
                        avgRating: 0,
                        avgCompletionTime: 0,
                        satisfactionScore: 0,
                        completionRate: 0,
                    },
                    metadata: {
                        ...item.metadata,
                        source: 'import',
                        importedAt: new Date(),
                        version: '1.0.0',
                    },
                    createdAt: new Date(),
                    updatedAt: new Date(),
                });

                imported++;

            } catch (error: any) {
                errors.push({
                    item,
                    error: error.message,
                });
            }
        }

        return { imported, errors };
    }

    // 🔍 Search Content
    async searchContent(query: string, filters?: ContentFilters): Promise<ContentItemDocument[]> {
        const searchQuery = this.buildSearchQuery(query, filters);

        const content = await this.contentModel
            .find(searchQuery)
            .sort({ score: { $meta: 'textScore' } })
            .limit(50)
            .lean()
            .exec();

        return content as unknown as ContentItemDocument[];
    }

    private buildSearchQuery(query: string, filters?: ContentFilters): any {
        const searchQuery: any = {
            status: ContentStatus.PUBLISHED,
        };

        // Si hay query de búsqueda, usar $text search
        if (query) {
            searchQuery.$text = { $search: query };
        }

        if (filters) {
            Object.assign(searchQuery, this.buildContentQuery(filters));
        }

        return searchQuery;
    }

    // 🏥 Health Check
    async healthCheck(): Promise<{
        status: string;
        totalContent: number;
        publishedContent: number;
        database: string;
        lastUpdated: Date | null;
        timestamp: Date;
    }> {
        try {
            const [total, published, lastUpdated] = await Promise.all([
                this.contentModel.countDocuments(),
                this.contentModel.countDocuments({ status: ContentStatus.PUBLISHED }),
                this.contentModel.findOne().sort({ updatedAt: -1 }).select('updatedAt').lean(),
            ]);

            // Verificar conexión a la base de datos
            await this.contentModel.findOne().lean();

            return {
                status: 'healthy',
                totalContent: total,
                publishedContent: published,
                database: 'connected',
                lastUpdated: lastUpdated?.updatedAt || null,
                timestamp: new Date(),
            };
        } catch (error) {
            this.logger.error('Health check failed:', error);
            return {
                status: 'unhealthy',
                totalContent: 0,
                publishedContent: 0,
                database: 'disconnected',
                lastUpdated: null,
                timestamp: new Date(),
            };
        }
    }
}