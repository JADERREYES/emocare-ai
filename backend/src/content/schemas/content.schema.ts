// backend/src/content/schemas/content.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

export enum ContentType {
    MEDITATION = 'meditation',
    EXERCISE = 'exercise',
    ARTICLE = 'article',
    VIDEO = 'video',
    AUDIO = 'audio',
    COURSE = 'course',
    TOOL = 'tool',
    ASSESSMENT = 'assessment',
}

export enum ContentDifficulty {
    BEGINNER = 'beginner',
    INTERMEDIATE = 'intermediate',
    ADVANCED = 'advanced',
}

export enum ContentStatus {
    DRAFT = 'draft',
    PUBLISHED = 'published',
    ARCHIVED = 'archived',
    SCHEDULED = 'scheduled',
    HIDDEN = 'hidden',
}

export interface ContentStats {
    views: number;
    completions: number;
    shares: number;
    saves: number;
    avgRating: number;
    avgCompletionTime: number;
    satisfactionScore: number;
    completionRate: number;
}

export interface ContentStep {
    order: number;
    title: string;
    description: string;
    duration: number;
    mediaUrl: string;
    mediaType: 'image' | 'video' | 'audio' | 'text';
    instructions: string[];
    tips: string[];
}

@Schema({ timestamps: true, collection: 'content_items' })
export class ContentItem extends Document {
    @Prop({ default: () => uuidv4() })
    contentId: string;

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    description: string;

    @Prop({ type: String, enum: ContentType, required: true })
    type: ContentType;

    @Prop({ type: String, enum: ContentDifficulty, default: ContentDifficulty.BEGINNER })
    difficulty: ContentDifficulty;

    @Prop({ type: String, enum: ContentStatus, default: ContentStatus.DRAFT })
    status: ContentStatus;

    @Prop({ type: [String], default: [] })
    tags: string[];

    @Prop({ type: [String], default: [] })
    emotions: string[];

    @Prop({ type: [String], default: [] })
    benefits: string[];

    @Prop({ default: 0 })
    duration: number;

    @Prop({ default: '' })
    thumbnail: string;

    @Prop({ default: '' })
    mediaUrl: string;

    @Prop({ type: [Object], default: [] })
    steps: ContentStep[];

    @Prop({ type: Object, default: {} })
    prerequisites: {
        requiredLevel: number;
        requiredItems: string[];
        recommendedItems: string[];
    };

    @Prop({ type: Object, default: {} })
    targetAudience: {
        minAge: number;
        maxAge: number;
        genders: string[];
        conditions: string[];
        wellnessRange: {
            min: number;
            max: number;
        };
    };

    @Prop({ type: Object, default: {} })
    stats: ContentStats;

    @Prop({ type: Object, default: {} })
    aiConfig: {
        personality: string;
        tone: string;
        pace: string;
        prompts: string[];
        fallbacks: string[];
    };

    @Prop({ type: [Object], default: [] })
    variations: Array<{
        language: string;
        title: string;
        description: string;
        steps: ContentStep[];
        mediaUrl: string;
    }>;

    @Prop({ type: Object, default: {} })
    metadata: {
        authorId: string;
        reviewerId: string;
        publishedBy: string;
        source: string;
        license: string;
        version: string;
        lastReviewed: Date;
        nextReview: Date;
    };

    @Prop({ type: [String], default: [] })
    relatedContent: string[];

    @Prop({ type: Object, default: {} })
    scheduling: {
        publishAt: Date;
        unpublishAt: Date;
        recurrence: string;
        timezone: string;
    };

    @Prop({ type: Object, default: {} })
    accessControl: {
        subscriptionLevel: string[];
        roles: string[];
        countries: string[];
        ageRestricted: boolean;
        requiresConsent: boolean;
    };

    @Prop({ default: false })
    featured: boolean;

    @Prop({ default: 0 })
    priority: number;

    @Prop({ type: [Object], default: [] })
    reviews: Array<{
        userId: string;
        rating: number;
        comment: string;
        timestamp: Date;
        helpful: number;
    }>;
}

export const ContentItemSchema = SchemaFactory.createForClass(ContentItem);

// Índices
ContentItemSchema.index({ type: 1, status: 1 });
ContentItemSchema.index({ tags: 1 });
ContentItemSchema.index({ emotions: 1 });
ContentItemSchema.index({ 'targetAudience.wellnessRange': 1 });
ContentItemSchema.index({ featured: 1, priority: -1 });
ContentItemSchema.index({ createdAt: -1 });
ContentItemSchema.index({ 'stats.avgRating': -1 });
ContentItemSchema.index({ 'stats.completionRate': -1 });