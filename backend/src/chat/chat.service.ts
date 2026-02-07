// backend/src/chat/chat.service.ts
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
import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuidv4 } from 'uuid';
import { HarmCategory, HarmBlockThreshold } from '@google/generative-ai';

import { UsersService } from '../users/users.service';
import {
  ChatMessage,
  ChatMessageDocument,
  MessageType,
  MessageStatus,
  SentimentAnalysis,
  WellnessImpact
} from './schemas/chat-message.schema';
import {
  ChatSession,
  ChatSessionDocument,
  SessionStatus
} from './schemas/chat-session.schema';

interface ProcessMessageOptions {
  context?: any;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: any;
}

export interface ChatResponse {
  success: boolean;
  response: string;
  wellnessScore: number;
  sentiment: SentimentAnalysis;
  messageId: string;
  sessionId: string;
  suggestedActions?: string[];
  resources?: string[];
  metadata?: any;
  error?: string;
}

interface SessionAnalytics {
  totalMessages: number;
  avgResponseTime: number;
  sentimentTrend: {
    positive: number;
    neutral: number;
    negative: number;
    critical: number;
  };
  wellnessChange: number;
  engagementScore: number;
  topics: string[];
  keyInsights: string[];
  avgMessageLength?: number;
}

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private genAI: GoogleGenerativeAI;
  private model: any;
  private readonly MAX_TOKENS = 4000;
  private readonly MAX_SESSION_DURATION = 30 * 60 * 1000; // 30 minutos
  private readonly EMERGENCY_KEYWORDS = [
    'suicidio', 'suicidar', 'matarme', 'morirme', 'no quiero vivir',
    'depresión profunda', 'crisis', 'ataque', 'pánico', 'emergencia',
    'ayuda urgente', 'no aguanto', 'desesperado'
  ];

  constructor(
    @InjectModel(ChatMessage.name) private chatMessageModel: Model<ChatMessageDocument>,
    @InjectModel(ChatSession.name) private chatSessionModel: Model<ChatSessionDocument>,
    private usersService: UsersService,
    private eventEmitter: EventEmitter2,
  ) {
    // Inicializar Gemini AI
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      this.logger.warn('GEMINI_API_KEY no configurada. Usando modo simulación.');
    } else {
      try {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({
          model: 'gemini-pro',
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: HarmCategory.HARM_CATEGORY_HARASSMENT,
              threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
              category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
              threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
              category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
              threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
            {
              category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
              threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            },
          ],
        });
        this.logger.log('Gemini AI inicializado correctamente');
      } catch (error) {
        this.logger.error('Error inicializando Gemini AI:', error);
      }
    }
  }

  // 💬 Procesar mensaje principal
  async processMessage(
    userId: string,
    message: string,
    options: ProcessMessageOptions = {}
  ): Promise<ChatResponse> {
    const startTime = Date.now();
    const messageId = uuidv4();

    try {
      // 1. Validaciones iniciales
      if (!message || message.trim().length === 0) {
        throw new BadRequestException('El mensaje no puede estar vacío');
      }

      if (message.length > 1000) {
        throw new BadRequestException('El mensaje es demasiado largo (máximo 1000 caracteres)');
      }

      // 2. Obtener información del usuario
      const user = await this.usersService.findById(userId);
      if (!user) {
        throw new NotFoundException(`Usuario ${userId} no encontrado`);
      }

      // 3. Verificar emergencia
      const isEmergency = this.checkForEmergency(message);
      if (isEmergency) {
        return await this.handleEmergency(userId, message, user);
      }

      // 4. Crear o obtener sesión activa
      let session = await this.getOrCreateSession(userId, user);

      // 5. Verificar si la sesión está activa
      if (session.status !== SessionStatus.ACTIVE) {
        session = await this.reactivateSession(session._id.toString());
      }

      // 6. Analizar sentimiento
      const sentiment = await this.analyzeSentiment(message);

      // 7. Detectar temas
      const topics = this.extractTopics(message);

      // 8. Generar contexto
      const context = await this.buildContext(user, session, sentiment, topics, options.context);

      // 9. Generar respuesta con IA
      const aiResponse = await this.generateAIResponse(message, context);

      // 10. Calcular impacto en wellness
      const wellnessImpact = this.calculateWellnessImpact(sentiment, aiResponse);
      const newWellness = Math.max(0, Math.min(100, user.wellnessScore + wellnessImpact.scoreChange));

      // 11. Actualizar wellness del usuario
      await this.usersService.updateWellnessScore(
        userId,
        newWellness,
        `chat_interaction: ${sentiment.label}`
      );

      // 12. Guardar mensaje
      const chatMessage = await this.chatMessageModel.create({
        messageId,
        userId: new Types.ObjectId(userId),
        sessionId: session._id,
        type: MessageType.USER,
        content: message,
        sentiment,
        wellnessImpact,
        status: MessageStatus.DELIVERED,
        tokens: this.countTokens(message),
        responseTime: Date.now() - startTime,
        aiModel: 'gemini-pro',
        metadata: {
          ipAddress: options.metadata?.ipAddress || '',
          userAgent: options.metadata?.userAgent || '',
          deviceType: options.metadata?.deviceType || 'web',
          location: options.metadata?.location || null,
          contextTags: topics,
          flagged: isEmergency,
          flagReason: isEmergency ? 'emergency_keyword' : '',
          priority: options.priority || 'normal',
          ...options.metadata,
        },
        suggestedActions: this.generateSuggestedActions(sentiment, topics),
        resources: this.suggestResources(topics, sentiment),
        isEmergency,
        needsFollowUp: this.needsFollowUp(sentiment, isEmergency),
        followUpDate: this.calculateFollowUpDate(sentiment),
        analytics: {
          engagementScore: this.calculateEngagementScore(message, aiResponse.response),
          helpfulness: 0, // Se actualizará con feedback
          satisfaction: 0,
          replyRate: 0,
        },
        createdAt: new Date(),
      });

      // 13. Guardar respuesta del AI
      const aiMessage = await this.chatMessageModel.create({
        messageId: uuidv4(),
        userId: new Types.ObjectId(userId),
        sessionId: session._id,
        type: MessageType.AI,
        content: aiResponse.response,
        sentiment: aiResponse.sentiment,
        wellnessImpact: {
          scoreChange: wellnessImpact.scoreChange,
          reason: 'ai_response',
          timestamp: new Date(),
        },
        status: MessageStatus.SENT,
        tokens: this.countTokens(aiResponse.response),
        responseTime: aiResponse.responseTime,
        aiModel: aiResponse.model,
        metadata: {
          promptTokens: aiResponse.promptTokens,
          completionTokens: aiResponse.completionTokens,
          totalTokens: aiResponse.totalTokens,
        },
        suggestedActions: aiResponse.suggestedActions,
        resources: aiResponse.resources,
        createdAt: new Date(Date.now() + 1), // Para mantener orden
      });

      // 14. Actualizar sesión
      await this.updateSession(session._id.toString(), {
        messageCount: session.messageCount + 2,
        wellnessTrend: [...session.wellnessTrend, newWellness],
        topics: [...new Set([...session.topics, ...topics])],
        emotions: [...new Set([...session.emotions, ...sentiment.emotions])],
        duration: Date.now() - new Date(session.startTime).getTime(),
        analytics: this.calculateSessionAnalytics(session, chatMessage, aiMessage),
        lastActivity: new Date(),
      });

      // 15. Emitir eventos
      this.emitEvents(userId, session._id.toString(), {
        message: chatMessage,
        aiMessage,
        user,
        wellnessChange: wellnessImpact.scoreChange,
        isEmergency,
      });

      // 16. Registrar métricas
      await this.recordMetrics({
        userId,
        sessionId: session._id.toString(),
        messageId,
        processingTime: Date.now() - startTime,
        tokensUsed: aiResponse.totalTokens,
        wellnessImpact: wellnessImpact.scoreChange,
        sentiment: sentiment.label,
      });

      // 17. Retornar respuesta
      return {
        success: true,
        response: aiResponse.response,
        wellnessScore: newWellness,
        sentiment,
        messageId: chatMessage._id.toString(),
        sessionId: session._id.toString(),
        suggestedActions: aiResponse.suggestedActions,
        resources: aiResponse.resources,
        metadata: {
          processingTime: Date.now() - startTime,
          tokens: aiResponse.totalTokens,
          model: aiResponse.model,
          emergency: isEmergency,
        },
      };

    } catch (error) {
      this.logger.error(`Error procesando mensaje ${messageId}:`, error);

      // Respuesta de fallback
      const fallbackResponse = await this.getFallbackResponse(message, error);

      return {
        success: false,
        response: fallbackResponse,
        wellnessScore: 50,
        sentiment: {
          label: 'neutral',
          score: 0,
          emotions: [],
          confidence: 0,
        },
        messageId,
        sessionId: 'error',
        error: error.message,
        metadata: {
          error: true,
          errorType: error.constructor.name,
          processingTime: Date.now() - startTime,
        },
      };
    }
  }

  // 🧠 IA Integration
  private async generateAIResponse(
    userMessage: string,
    context: any
  ): Promise<{
    response: string;
    sentiment: SentimentAnalysis;
    responseTime: number;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    suggestedActions: string[];
    resources: string[];
  }> {
    const startTime = Date.now();

    try {
      // Verificar si la IA está disponible
      if (!this.model) {
        return this.getSimulatedResponse(userMessage, context);
      }

      // Construir prompt
      const prompt = this.buildPrompt(userMessage, context);

      // Verificar límite de tokens
      const promptTokens = this.countTokens(prompt);
      if (promptTokens > this.MAX_TOKENS) {
        this.logger.warn(`Prompt excede límite de tokens: ${promptTokens}`);
        return this.getFallbackAIResponse(userMessage, context);
      }

      // Generar respuesta
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Analizar respuesta
      const responseSentiment = await this.analyzeSentiment(text);

      // Extraer acciones sugeridas y recursos
      const { cleanResponse, suggestedActions, resources } = this.extractResponseComponents(text);

      // Calcular tokens
      const completionTokens = this.countTokens(text);
      const totalTokens = promptTokens + completionTokens;

      return {
        response: cleanResponse,
        sentiment: responseSentiment,
        responseTime: Date.now() - startTime,
        model: 'gemini-pro',
        promptTokens,
        completionTokens,
        totalTokens,
        suggestedActions,
        resources,
      };

    } catch (error) {
      this.logger.error('Error en generateAIResponse:', error);
      return this.getFallbackAIResponse(userMessage, context);
    }
  }

  private buildPrompt(userMessage: string, context: any): string {
    const { user, session, sentiment, topics, history } = context;

    return `
# CONTEXTO DE LA CONVERSACIÓN
Eres EmoCare, un asistente de salud emocional IA. Tu objetivo es proporcionar apoyo emocional, 
herramientas prácticas y recursos útiles para mejorar el bienestar mental del usuario.

## INFORMACIÓN DEL USUARIO:
- Nombre: ${user.name || 'Usuario'}
- Edad: ${user.age || 'No especificada'}
- Género: ${user.gender || 'No especificado'}
- Puntuación de bienestar actual: ${user.wellnessScore}/100
- Estado emocional: ${user.emotionalState || 'medio'}
- Suscripción: ${user.subscription || 'trial'}
- Personalidad preferida: ${user.preferences?.aiPersonality || 'empática'}
- Intereses: ${user.interests?.join(', ') || 'No especificados'}
- Condiciones mencionadas: ${user.conditions?.join(', ') || 'Ninguna'}

## ESTADO ACTUAL:
- Sentimiento detectado: ${sentiment.label} (${sentiment.score}%)
- Emociones identificadas: ${sentiment.emotions.join(', ') || 'ninguna'}
- Temas detectados: ${topics.join(', ') || 'general'}

## HISTORIAL RECIENTE (últimos 3 mensajes):
${history?.slice(-3).map((msg: any) =>
      `${msg.type === 'user' ? 'Usuario' : 'Tú'}: ${msg.content.substring(0, 100)}${msg.content.length > 100 ? '...' : ''}`
    ).join('\n') || 'Primera interacción'}

## INSTRUCCIONES ESPECÍFICAS:
1. Sé ${user.preferences?.aiPersonality || 'empática'} y profesional
2. Adapta tu tono al estado emocional: ${this.getToneGuidelines(sentiment.label)}
3. Mantén respuestas entre 2-4 oraciones (máximo 3 frases)
4. NO des diagnósticos médicos ni consejos médicos
5. Ofrece apoyo práctico y validación emocional
6. Si es apropiado, sugiere un ejercicio breve o técnica
7. Incluye un recurso relevante si corresponde
8. Evita lenguaje técnico o académico
9. Usa emojis apropiados (máximo 2 por respuesta)
10. Si detectas emergencia, proporciona recursos de crisis

## FORMATO DE RESPUESTA:
[RESPUESTA_PRINCIPAL]

[ACCIONES_SUGERIDAS] (opcional, si es relevante)
[RECURSOS] (opcional, si es relevante)

## MENSAJE DEL USUARIO:
"${userMessage}"

## TU RESPUESTA (en español natural):
    `;
  }

  private getToneGuidelines(sentiment: string): string {
    const guidelines: Record<string, string> = {
      positive: 'Tono alegre y motivacional, celebra los logros, refuerza positivamente',
      neutral: 'Tono cálido y empático, escucha activa, valida sentimientos',
      negative: 'Tono compasivo y de apoyo, valida el dolor, ofrece consuelo práctico',
      critical: 'Tono calmante y de contención, prioriza seguridad, ofrece recursos inmediatos',
    };

    return guidelines[sentiment] || guidelines.neutral;
  }

  private extractResponseComponents(text: string): {
    cleanResponse: string;
    suggestedActions: string[];
    resources: string[];
  } {
    // Separar respuesta principal de acciones y recursos
    const lines = text.split('\n').filter(line => line.trim());
    let cleanResponse = '';
    const suggestedActions: string[] = [];
    const resources: string[] = [];

    let section = 'response';

    for (const line of lines) {
      if (line.toLowerCase().includes('[acciones_sugeridas]')) {
        section = 'actions';
        continue;
      }

      if (line.toLowerCase().includes('[recursos]')) {
        section = 'resources';
        continue;
      }

      if (line.match(/^\[.*\]$/)) {
        // Ignorar otros encabezados de formato
        continue;
      }

      switch (section) {
        case 'response':
          cleanResponse += line + ' ';
          break;
        case 'actions':
          if (line.trim() && !line.match(/^[-•*]\s/)) {
            suggestedActions.push(`• ${line.trim()}`);
          } else {
            suggestedActions.push(line.trim());
          }
          break;
        case 'resources':
          if (line.trim() && !line.match(/^[-•*]\s/)) {
            resources.push(`• ${line.trim()}`);
          } else {
            resources.push(line.trim());
          }
          break;
      }
    }

    // Limpiar respuesta
    cleanResponse = cleanResponse
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\\*/g, '')
      .replace(/^["']|["']$/g, '');

    return {
      cleanResponse,
      suggestedActions: suggestedActions.filter(a => a.trim()),
      resources: resources.filter(r => r.trim()),
    };
  }

  // 🎭 Análisis de Sentimiento
  private async analyzeSentiment(text: string): Promise<SentimentAnalysis> {
    try {
      const positiveWords = [
        'feliz', 'contento', 'alegre', 'genial', 'excelente', 'maravilloso',
        'fantástico', 'increíble', 'gracias', 'bien', 'mejor', 'esperanza',
        'optimista', 'emocionado', 'agradecido', 'satisfecho', 'orgulloso'
      ];

      const negativeWords = [
        'triste', 'deprimido', 'ansioso', 'estresado', 'preocupado', 'asustado',
        'enojado', 'frustrado', 'desesperado', 'solo', 'vacío', 'culpa',
        'vergüenza', 'miedo', 'pánico', 'desesperanza', 'agotado', 'abrumado'
      ];

      const criticalWords = [
        'suicidio', 'matar', 'morir', 'acabar', 'no aguanto', 'no puedo más',
        'sin salida', 'sin esperanza', 'quiero desaparecer', 'no quiero vivir'
      ];

      const words = text.toLowerCase().split(/\s+/);
      let positiveCount = 0;
      let negativeCount = 0;
      let criticalCount = 0;
      let totalWeighted = 0;

      words.forEach(word => {
        if (positiveWords.some(pw => word.includes(pw))) {
          positiveCount++;
          totalWeighted += 1;
        }
        if (negativeWords.some(nw => word.includes(nw))) {
          negativeCount++;
          totalWeighted -= 1;
        }
        if (criticalWords.some(cw => word.includes(cw))) {
          criticalCount++;
          totalWeighted -= 3;
        }
      });

      // Detectar emociones específicas
      const emotions: string[] = [];
      if (text.includes('ansioso') || text.includes('nervioso') || text.includes('preocupado')) {
        emotions.push('ansiedad');
      }
      if (text.includes('triste') || text.includes('deprimido') || text.includes('desanimado')) {
        emotions.push('tristeza');
      }
      if (text.includes('enojado') || text.includes('molesto') || text.includes('frustrado')) {
        emotions.push('ira');
      }
      if (text.includes('feliz') || text.includes('contento') || text.includes('alegre')) {
        emotions.push('alegría');
      }
      if (text.includes('culpa') || text.includes('vergüenza') || text.includes('arrepentido')) {
        emotions.push('culpa');
      }
      if (text.includes('solo') || text.includes('aislado') || text.includes('abandonado')) {
        emotions.push('soledad');
      }
      if (text.includes('miedo') || text.includes('asustado') || text.includes('temeroso')) {
        emotions.push('miedo');
      }

      // Calcular puntuación
      const total = Math.max(1, words.length / 10); // Normalizar por longitud
      let score = (totalWeighted / total) * 25; // Escalar a -100 a 100
      score = Math.max(-100, Math.min(100, score));

      // Determinar etiqueta
      let label: 'positive' | 'neutral' | 'negative' | 'critical' = 'neutral';
      if (criticalCount > 0) {
        label = 'critical';
      } else if (score > 20) {
        label = 'positive';
      } else if (score < -20) {
        label = 'negative';
      }

      // Calcular confianza (simplificado)
      const confidence = Math.min(1, (Math.abs(score) / 100) * 0.8 + 0.2);

      return {
        label,
        score,
        emotions: [...new Set(emotions)], // Eliminar duplicados
        confidence,
      };

    } catch (error) {
      this.logger.error('Error en analyzeSentiment:', error);
      return {
        label: 'neutral',
        score: 0,
        emotions: [],
        confidence: 0.5,
      };
    }
  }

  // 🎯 Gestión de Sesiones
  private async getOrCreateSession(userId: string, user: any): Promise<ChatSessionDocument> {
    // Buscar sesión activa
    let session = await this.chatSessionModel
      .findOne({
        userId: new Types.ObjectId(userId),
        status: SessionStatus.ACTIVE,
      })
      .exec();

    // Si no hay sesión activa o la última es muy vieja, crear nueva
    if (!session || this.isSessionExpired(session)) {
      if (session) {
        // Finalizar sesión anterior
        await this.endSession(session._id.toString(), SessionStatus.TIMEOUT);
      }

      // Crear nueva sesión
      session = await this.chatSessionModel.create({
        sessionId: uuidv4(),
        userId: new Types.ObjectId(userId),
        startTime: new Date(),
        status: SessionStatus.ACTIVE,
        messageCount: 0,
        wellnessTrend: [user.wellnessScore],
        topics: [],
        emotions: [],
        analytics: {
          avgResponseTime: 0,
          avgMessageLength: 0,
          sentimentTrend: { positive: 0, neutral: 0, negative: 0, critical: 0 },
          wellnessChange: 0,
          engagementScore: 0,
          topics: [],
          keyInsights: []
        },
        metadata: {
          deviceType: 'web',
          browser: 'unknown',
          os: 'unknown',
          ipAddress: '',
          location: null,
        },
      });

      this.logger.log(`Nueva sesión creada: ${session.sessionId} para usuario ${userId}`);
    }

    return session;
  }

  private isSessionExpired(session: ChatSessionDocument): boolean {
    const now = new Date();
    const lastActivity = session.lastActivity || session.startTime;
    const inactiveTime = now.getTime() - new Date(lastActivity).getTime();

    return inactiveTime > this.MAX_SESSION_DURATION;
  }

  private async reactivateSession(sessionId: string): Promise<ChatSessionDocument> {
    const session = await this.chatSessionModel
      .findByIdAndUpdate(
        new Types.ObjectId(sessionId),
        {
          status: SessionStatus.ACTIVE,
          lastActivity: new Date(),
        },
        { new: true }
      )
      .exec();

    if (!session) {
      throw new NotFoundException(`Sesión ${sessionId} no encontrada`);
    }

    this.logger.log(`Sesión reactivada: ${session.sessionId}`);
    return session;
  }

  async endSession(sessionId: string, status: SessionStatus = SessionStatus.COMPLETED): Promise<ChatSessionDocument> {
    const session = await this.chatSessionModel
      .findById(new Types.ObjectId(sessionId))
      .exec();

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const duration = Date.now() - new Date(session.startTime).getTime();
    const summary = await this.generateSessionSummary(sessionId);

    const updatedSession = await this.chatSessionModel.findByIdAndUpdate(
      new Types.ObjectId(sessionId),
      {
        status,
        endTime: new Date(),
        duration,
        summary,
      },
      { new: true }
    ).exec();

    if (!updatedSession) {
      throw new NotFoundException(`Sesión ${sessionId} no encontrada`);
    }

    this.eventEmitter.emit('session.ended', {
      sessionId: updatedSession.sessionId,
      userId: updatedSession.userId,
      status,
      duration: updatedSession.duration,
      messageCount: updatedSession.messageCount,
      wellnessChange: updatedSession.analytics?.wellnessChange || 0,
    });

    return updatedSession;
  }

  // 📊 Analytics
  private calculateWellnessImpact(
    sentiment: SentimentAnalysis,
    aiResponse: any
  ): WellnessImpact {
    const baseImpact: Record<string, number> = {
      critical: -8,
      negative: -3,
      neutral: 0,
      positive: 5,
    };

    const scoreChange = baseImpact[sentiment.label] || 0;

    // Ajustar basado en calidad de respuesta
    const responseQuality = this.evaluateResponseQuality(aiResponse);
    const qualityMultiplier = 0.5 + (responseQuality / 10);

    const adjustedChange = Math.round(scoreChange * qualityMultiplier * 10) / 10;

    return {
      scoreChange: adjustedChange,
      reason: `sentiment_${sentiment.label}_response_quality_${responseQuality}`,
      timestamp: new Date(),
    };
  }

  private evaluateResponseQuality(response: any): number {
    let quality = 5; // Puntuación base

    // Longitud adecuada (2-4 oraciones)
    const sentences = response.response.split(/[.!?]+/).filter((s: string) => s.trim()).length;
    if (sentences >= 2 && sentences <= 4) quality += 2;

    // Incluye recursos o acciones
    if (response.suggestedActions?.length > 0) quality += 1;
    if (response.resources?.length > 0) quality += 1;

    // Tiempo de respuesta
    if (response.responseTime < 3000) quality += 1; // Menos de 3 segundos
    if (response.responseTime > 10000) quality -= 1; // Más de 10 segundos

    return Math.max(1, Math.min(10, quality));
  }

  private calculateSessionAnalytics(
    session: ChatSessionDocument,
    userMessage: ChatMessageDocument,
    aiMessage: ChatMessageDocument
  ): SessionAnalytics {
    const messages = [userMessage, aiMessage];

    const analytics: SessionAnalytics = {
      totalMessages: session.messageCount + 2,
      avgResponseTime: aiMessage.responseTime || 0,
      sentimentTrend: {
        positive: userMessage.sentiment?.label === 'positive' ? 1 : 0,
        neutral: userMessage.sentiment?.label === 'neutral' ? 1 : 0,
        negative: userMessage.sentiment?.label === 'negative' ? 1 : 0,
        critical: userMessage.sentiment?.label === 'critical' ? 1 : 0,
      },
      wellnessChange: userMessage.wellnessImpact?.scoreChange || 0,
      engagementScore: this.calculateEngagementScore(userMessage.content, aiMessage.content),
      topics: [...new Set([...session.topics, ...this.extractTopics(userMessage.content)])],
      keyInsights: this.extractKeyInsights([userMessage, aiMessage]),
      avgMessageLength: (userMessage.content.length + aiMessage.content.length) / 2,
    };

    return analytics;
  }

  private calculateAverageResponseTime(responseTimes: number[]): number {
    if (responseTimes.length === 0) return 0;
    return responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  }

  private calculateSentimentTrend(sentiments: SentimentAnalysis[]): any {
    const trend = { positive: 0, neutral: 0, negative: 0, critical: 0 };

    sentiments.forEach(sentiment => {
      if (sentiment.label in trend) {
        trend[sentiment.label as keyof typeof trend]++;
      }
    });

    return trend;
  }

  private calculateWellnessChange(wellnessScores: number[]): number {
    if (wellnessScores.length < 2) return 0;
    return wellnessScores[wellnessScores.length - 1] - wellnessScores[0];
  }

  private calculateEngagementScore(userMessage: string, aiResponse: string): number {
    let score = 5;

    // Longitud del mensaje del usuario
    if (userMessage.length > 20) score += 1;
    if (userMessage.length > 50) score += 1;

    // Complejidad del mensaje (palabras únicas)
    const uniqueWords = new Set(userMessage.toLowerCase().split(/\s+/)).size;
    if (uniqueWords > 5) score += 1;

    // Calidad de la respuesta (longitud y contenido)
    if (aiResponse.length > 50) score += 1;
    if (aiResponse.includes('¿') || aiResponse.includes('?')) score += 1; // Preguntas

    return Math.max(1, Math.min(10, score));
  }

  private extractTopics(text: string): string[] {
    const topicsMap: Record<string, string[]> = {
      'ansiedad': ['ansioso', 'nervioso', 'preocupado', 'tensión', 'pánico'],
      'depresión': ['triste', 'deprimido', 'desanimado', 'vacío', 'sin energía'],
      'estrés': ['estresado', 'agobiado', 'presión', 'carga'],
      'relaciones': ['pareja', 'amigos', 'familia', 'soledad', 'conflicto'],
      'trabajo': ['empleo', 'carrera', 'jefe', 'colegas', 'desempleo'],
      'estudio': ['exámenes', 'universidad', 'escuela', 'aprendizaje'],
      'sueño': ['insomnio', 'dormir', 'descanso', 'fatiga'],
      'alimentación': ['comida', 'dieta', 'hábitos', 'peso'],
      'ejercicio': ['deporte', 'actividad', 'físico', 'gimnasio'],
      'mindfulness': ['meditación', 'atención', 'presente', 'respiración'],
    };

    const foundTopics: string[] = [];
    const lowerText = text.toLowerCase();

    Object.entries(topicsMap).forEach(([topic, keywords]) => {
      if (keywords.some(keyword => lowerText.includes(keyword))) {
        foundTopics.push(topic);
      }
    });

    return foundTopics;
  }

  private extractKeyInsights(messages: ChatMessageDocument[]): string[] {
    const insights: string[] = [];

    // Extraer insights básicos
    messages.forEach(message => {
      if (message.sentiment?.label === 'critical') {
        insights.push('Usuario en estado crítico - necesita atención inmediata');
      }

      if (message.isEmergency) {
        insights.push('Se detectaron palabras clave de emergencia');
      }

      if (message.sentiment?.emotions.includes('soledad')) {
        insights.push('Usuario expresa sentimientos de soledad');
      }

      if (message.suggestedActions?.length > 0) {
        insights.push(`Acciones sugeridas: ${message.suggestedActions.join(', ')}`);
      }
    });

    return insights.slice(0, 5); // Limitar a 5 insights
  }

  // 🚨 Manejo de Emergencias
  private checkForEmergency(message: string): boolean {
    const lowerMessage = message.toLowerCase();
    return this.EMERGENCY_KEYWORDS.some(keyword => lowerMessage.includes(keyword));
  }

  private async handleEmergency(
    userId: string,
    message: string,
    user: any
  ): Promise<ChatResponse> {
    this.logger.warn(`🚨 EMERGENCIA detectada para usuario ${userId}: ${message.substring(0, 50)}...`);

    // 1. Notificar a administradores
    this.eventEmitter.emit('chat.emergency', {
      userId,
      userName: user.name,
      userEmail: user.email,
      message,
      timestamp: new Date(),
      location: user.metadata?.lastKnownLocation,
      emergencyContact: user.emergencyContact,
    });

    // 2. Crear sesión de emergencia
    const session = await this.chatSessionModel.create({
      sessionId: uuidv4(),
      userId: new Types.ObjectId(userId),
      startTime: new Date(),
      status: SessionStatus.ACTIVE,
      messageCount: 0,
      wellnessTrend: [user.wellnessScore],
      topics: ['emergencia', 'crisis'],
      emotions: ['emergencia'],
      escalated: true,
      escalatedTo: 'emergency_team',
      escalationTime: new Date(),
      metadata: {
        emergency: true,
        emergencyLevel: 'high',
      },
    });

    // 3. Respuesta de emergencia
    const emergencyResponse = this.getEmergencyResponse();

    // 4. Guardar mensaje de emergencia
    await this.chatMessageModel.create({
      messageId: uuidv4(),
      userId: new Types.ObjectId(userId),
      sessionId: session._id,
      type: MessageType.USER,
      content: message,
      sentiment: {
        label: 'critical',
        score: -100,
        emotions: ['emergencia', 'crisis'],
        confidence: 0.9,
      },
      wellnessImpact: {
        scoreChange: -10,
        reason: 'emergency_situation',
        timestamp: new Date(),
      },
      status: MessageStatus.DELIVERED,
      isEmergency: true,
      metadata: {
        emergency: true,
        priority: 'urgent',
      },
      createdAt: new Date(),
    });

    // 5. Retornar respuesta de emergencia
    return {
      success: true,
      response: emergencyResponse,
      wellnessScore: Math.max(0, user.wellnessScore - 10),
      sentiment: {
        label: 'critical',
        score: -100,
        emotions: ['emergencia'],
        confidence: 1,
      },
      messageId: uuidv4(),
      sessionId: session._id.toString(),
      suggestedActions: [
        'Contacta a una línea de crisis: 911 o tu línea local de emergencia',
        'Habla con alguien de confianza inmediatamente',
        'Ve a un lugar seguro si te sientes en peligro',
      ],
      resources: [
        'Línea Nacional de Prevención del Suicidio: 988',
        'Crisis Text Line: Envía HOME al 741741',
        'International Association for Suicide Prevention: https://www.iasp.info/',
      ],
      metadata: {
        emergency: true,
        escalated: true,
        timestamp: new Date(),
      },
    };
  }

  private getEmergencyResponse(): string {
    return `🚨 **ATENCIÓN - RECURSO DE CRISIS**

He detectado que podrías estar en una situación de crisis. Tu seguridad es lo más importante.

**POR FAVOR, CONTACTA INMEDIATAMENTE:**
• 📞 Línea Nacional de Prevención del Suicidio: **988**
• 📱 Crisis Text Line: Envía **HOME** al **741741**
• 🏥 Servicios de emergencia local: **911**

**ESTÁS AQUÍ:** No estás solo/a. Hay personas que quieren ayudarte y recursos disponibles para apoyarte en este momento difícil.

**MIENTRAS TANTO:**
• Ve a un lugar seguro
• Habla con alguien de confianza
• Recuerda que este momento de dolor pasará

Yo seguiré aquí para apoyarte, pero primero es importante que contactes ayuda profesional inmediata.`;
  }

  // 🔧 Helper Methods
  private async buildContext(
    user: any,
    session: ChatSessionDocument,
    sentiment: SentimentAnalysis,
    topics: string[],
    extraContext?: any
  ): Promise<any> {
    // Obtener historial reciente
    const history = await this.chatMessageModel
      .find({
        sessionId: session._id,
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('type content sentiment')
      .lean()
      .exec();

    return {
      user: {
        name: user.name,
        age: user.age,
        gender: user.gender,
        wellnessScore: user.wellnessScore,
        emotionalState: user.emotionalState,
        subscription: user.subscription,
        preferences: user.preferences,
        interests: user.interests,
        conditions: user.conditions,
      },
      session: {
        messageCount: session.messageCount,
        startTime: session.startTime,
        wellnessTrend: session.wellnessTrend,
        topics: session.topics,
        emotions: session.emotions,
      },
      sentiment,
      topics,
      history: history.reverse().map(msg => ({
        type: msg.type === MessageType.USER ? 'user' : 'ai',
        content: msg.content,
        sentiment: msg.sentiment,
      })),
      extraContext,
    };
  }

  private generateSuggestedActions(sentiment: SentimentAnalysis, topics: string[]): string[] {
    const actions: string[] = [];

    // Acciones basadas en sentimiento
    if (sentiment.label === 'critical') {
      actions.push('Contactar línea de crisis 988');
      actions.push('Hablar con alguien de confianza inmediatamente');
      actions.push('Buscar un lugar seguro');
    } else if (sentiment.label === 'negative') {
      actions.push('Practicar respiración profunda por 1 minuto');
      actions.push('Escribir tres cosas por las que estás agradecido/a');
      actions.push('Salir a caminar por 10 minutos');
    } else if (sentiment.label === 'positive') {
      actions.push('Compartir este momento positivo con alguien');
      actions.push('Registrar este sentimiento en tu diario');
      actions.push('Planificar algo agradable para más tarde');
    }

    // Acciones basadas en temas
    if (topics.includes('ansiedad')) {
      actions.push('Ejercicio de grounding 5-4-3-2-1');
      actions.push('Meditación guiada para la ansiedad (5 min)');
    }

    if (topics.includes('estrés')) {
      actions.push('Técnica de respiración cuadrada');
      actions.push('Tomar un descanso de 5 minutos');
    }

    if (topics.includes('sueño')) {
      actions.push('Rutina de relajación antes de dormir');
      actions.push('Limitar pantallas 1 hora antes de dormir');
    }

    return actions.slice(0, 3); // Máximo 3 acciones
  }

  private suggestResources(topics: string[], sentiment: SentimentAnalysis): string[] {
    const resources: string[] = [];

    // Recursos de emergencia
    if (sentiment.label === 'critical') {
      resources.push('Línea Nacional de Prevención del Suicidio: 988');
      resources.push('Crisis Text Line: Envía HOME al 741741');
      resources.push('International Association for Suicide Prevention');
    }

    // Recursos por tema
    const topicResources: Record<string, string[]> = {
      'ansiedad': [
        'Guía de manejo de ansiedad de Anxiety Canada',
        'Aplicación Calm para meditaciones',
        'Ejercicios de respiración guiada en YouTube',
      ],
      'depresión': [
        'Fundación Americana para la Prevención del Suicidio',
        'Aplicación MoodTools para seguimiento',
        'Grupos de apoyo en línea NAMI',
      ],
      'estrés': [
        'Técnicas de manejo de estrés de Mayo Clinic',
        'Aplicación Headspace para mindfulness',
        'Ejercicios de relajación progresiva',
      ],
      'relaciones': [
        'Guía de comunicación efectiva',
        'Libro "Los 5 lenguajes del amor"',
        'Terapia de pareja en línea',
      ],
    };

    topics.forEach(topic => {
      if (topicResources[topic]) {
        resources.push(...topicResources[topic]);
      }
    });

    return resources.slice(0, 3); // Máximo 3 recursos
  }

  private needsFollowUp(sentiment: SentimentAnalysis, isEmergency: boolean): boolean {
    return isEmergency ||
      sentiment.label === 'critical' ||
      (sentiment.label === 'negative' && sentiment.score < -40);
  }

  private calculateFollowUpDate(sentiment: SentimentAnalysis): Date {
    const now = new Date();

    switch (sentiment.label) {
      case 'critical':
        return new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 horas
      case 'negative':
        return new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 horas
      default:
        return new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3 días
    }
  }

  private countTokens(text: string): number {
    // Estimación simple: 1 token ≈ 4 caracteres en español
    return Math.ceil(text.length / 4);
  }

  // 📈 Métricas y Monitoreo
  private async recordMetrics(data: {
    userId: string;
    sessionId: string;
    messageId: string;
    processingTime: number;
    tokensUsed: number;
    wellnessImpact: number;
    sentiment: string;
  }): Promise<void> {
    try {
      this.eventEmitter.emit('chat.metrics', {
        ...data,
        timestamp: new Date(),
      });

      // Aquí podrías guardar en una colección de métricas
      this.logger.log(`Métricas registradas: ${JSON.stringify(data)}`);
    } catch (error) {
      this.logger.error('Error registrando métricas:', error);
    }
  }

  private emitEvents(
    userId: string,
    sessionId: string,
    data: any
  ): void {
    // Evento de mensaje procesado
    this.eventEmitter.emit('chat.message.processed', {
      userId,
      sessionId,
      messageId: data.message._id,
      aiMessageId: data.aiMessage._id,
      wellnessChange: data.wellnessChange,
      timestamp: new Date(),
    });

    // Evento para notificaciones
    if (data.isEmergency) {
      this.eventEmitter.emit('chat.emergency.escalated', {
        userId,
        sessionId,
        userName: data.user.name,
        userEmail: data.user.email,
        message: data.message.content.substring(0, 100),
        timestamp: new Date(),
      });
    }

    // Evento para analytics
    this.eventEmitter.emit('chat.analytics.update', {
      userId,
      sessionId,
      sentiment: data.message.sentiment.label,
      wellnessScore: data.user.wellnessScore + data.wellnessChange,
      topics: data.message.metadata.contextTags,
      timestamp: new Date(),
    });
  }

  // 🆘 Respuestas de Fallback
  private getSimulatedResponse(userMessage: string, context: any): any {
    const responses: Record<string, string[]> = {
      positive: [
        "¡Me alegra escuchar eso! Sigue cultivando esa energía positiva. Recuerda celebrar tus pequeños logros diarios. 😊",
        "Excelente actitud. Mantener una perspectiva positiva es clave para el bienestar emocional. ¿Hay algo específico que te tenga tan animado/a hoy?",
        "Tu positividad es contagiosa. Aprovecha este momento para hacer algo que disfrutes o conectar con alguien especial.",
      ],
      neutral: [
        "Gracias por compartir. A veces, simplemente expresar lo que sentimos puede ser terapéutico. Estoy aquí para escucharte cuando lo necesites.",
        "Entiendo. Los días pueden tener altibajos, y está bien sentir diferentes emociones. ¿Te gustaría explorar más sobre lo que estás experimentando?",
        "Estoy contigo en este momento. A veces el primer paso es reconocer cómo nos sentimos sin juzgarnos. ¿Hay algo en particular en lo que te gustaría trabajar hoy?",
      ],
      negative: [
        "Lamento que estés pasando por esto. Es valiente reconocer cuando nos sentimos mal. No estás solo/a en esto. 🫂",
        "Escucho tu dolor. Los sentimientos difíciles son parte de la experiencia humana, aunque no por ello menos dolorosos. ¿Quieres contarme más sobre lo que te preocupa?",
        "Estoy aquí para apoyarte. A veces, cuando las emociones son abrumadoras, puede ayudar dividir las cosas en pasos pequeños. ¿Qué sería un primer paso manejable para ti hoy?",
      ],
      critical: [
        "Veo que estás pasando por un momento muy difícil. Tu seguridad es lo más importante. Por favor, considera contactar ayuda profesional: Línea 988 o servicios de emergencia locales.",
        "Esto suena como una situación de crisis. Necesitas apoyo profesional inmediato. Te insto a que llames al 988 o busques ayuda médica de inmediato.",
        "Estoy muy preocupado por ti. Por favor, contacta a alguien de confianza o servicios de emergencia ahora mismo. No tienes que enfrentar esto solo/a.",
      ],
    };

    const category = context.sentiment?.label || 'neutral';
    const options = responses[category] || responses.neutral;
    const response = options[Math.floor(Math.random() * options.length)];

    return {
      response,
      sentiment: context.sentiment || {
        label: 'neutral',
        score: 0,
        emotions: [],
        confidence: 0.5,
      },
      responseTime: 500,
      model: 'simulated',
      promptTokens: this.countTokens(userMessage),
      completionTokens: this.countTokens(response),
      totalTokens: this.countTokens(userMessage) + this.countTokens(response),
      suggestedActions: this.generateSuggestedActions(context.sentiment, context.topics || []),
      resources: this.suggestResources(context.topics || [], context.sentiment),
    };
  }

  private getFallbackResponse(message: string, error: any): string {
    this.logger.error(`Usando fallback response para: ${message.substring(0, 50)}...`, error);

    const fallbacks = [
      "Estoy teniendo dificultades técnicas en este momento. ¿Podrías intentarlo de nuevo en un momento? Mientras tanto, recuerda respirar profundamente.",
      "Disculpa las molestias, estoy experimentando problemas técnicos. Tu bienestar es importante para mí. Por favor, intenta de nuevo en unos minutos.",
      "Hay un problema temporal con mi sistema. No te preocupes, estoy aquí para ayudarte. ¿Podrías reformular tu mensaje o intentar más tarde?",
    ];

    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }

  private getFallbackAIResponse(userMessage: string, context: any): any {
    return this.getSimulatedResponse(userMessage, context);
  }

  private async generateSessionSummary(sessionId: string): Promise<string> {
    try {
      const messages = await this.chatMessageModel
        .find({ sessionId: new Types.ObjectId(sessionId) })
        .sort({ createdAt: 1 })
        .limit(20)
        .select('content sentiment type')
        .lean()
        .exec();

      if (messages.length === 0) {
        return 'Sesión sin mensajes registrados.';
      }

      const userMessages = messages.filter(m => m.type === MessageType.USER);
      const aiMessages = messages.filter(m => m.type === MessageType.AI);

      const topics = new Set<string>();
      const emotions = new Set<string>();

      userMessages.forEach(msg => {
        if (msg.sentiment?.emotions) {
          msg.sentiment.emotions.forEach((e: string) => emotions.add(e));
        }
      });

      // Extraer temas comunes (simplificado)
      const commonWords = this.getCommonWords(userMessages.map(m => m.content));

      return `Resumen de sesión:
• Duración: ${messages.length} mensajes intercambiados
• Temas principales: ${Array.from(topics).join(', ') || 'varios'}
• Estado emocional predominante: ${this.getPredominantEmotion(Array.from(emotions))}
• Palabras clave: ${commonWords.join(', ')}
• Interacciones: ${userMessages.length} del usuario, ${aiMessages.length} del asistente`;
    } catch (error) {
      this.logger.error('Error generando resumen de sesión:', error);
      return 'No se pudo generar resumen de sesión.';
    }
  }

  private getCommonWords(texts: string[], limit: number = 5): string[] {
    const words = texts
      .join(' ')
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length > 3 && !this.isStopWord(word));

    const frequency: Record<string, number> = {};
    words.forEach(word => {
      frequency[word] = (frequency[word] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word]) => word);
  }

  private isStopWord(word: string): boolean {
    const stopWords = [
      'que', 'con', 'para', 'por', 'como', 'pero', 'porque',
      'este', 'esta', 'esto', 'ella', 'ello', 'ellos', 'ellas',
      'también', 'muy', 'mucho', 'poco', 'tan', 'así', 'entonces',
      'ahora', 'después', 'antes', 'siempre', 'nunca', 'a veces',
      'hola', 'gracias', 'por favor', 'adiós', 'hasta', 'luego',
    ];
    return stopWords.includes(word.toLowerCase());
  }

  private getPredominantEmotion(emotions: string[]): string {
    if (emotions.length === 0) return 'neutral';

    const frequency: Record<string, number> = {};
    emotions.forEach(emotion => {
      frequency[emotion] = (frequency[emotion] || 0) + 1;
    });

    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])[0][0];
  }

  private async updateSession(
    sessionId: string,
    updates: Partial<ChatSession>
  ): Promise<void> {
    await this.chatSessionModel.findByIdAndUpdate(
      new Types.ObjectId(sessionId),
      updates,
      { new: true }
    ).exec();
  }

  // 📊 Métodos Públicos para Analytics
  async getUserChatHistory(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      startDate?: Date;
      endDate?: Date;
      sessionId?: string;
    } = {}
  ): Promise<{ messages: ChatMessageDocument[]; total: number }> {
    const {
      limit = 50,
      offset = 0,
      startDate,
      endDate,
      sessionId,
    } = options;

    const query: any = { userId: new Types.ObjectId(userId) };

    if (sessionId) {
      query.sessionId = new Types.ObjectId(sessionId);
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = startDate;
      if (endDate) query.createdAt.$lte = endDate;
    }

    const [messages, total] = await Promise.all([
      this.chatMessageModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip(offset)
        .limit(limit)
        .exec(),
      this.chatMessageModel.countDocuments(query),
    ]);

    return {
      messages,
      total,
    };
  }

  async getSessionDetails(sessionId: string): Promise<{
    session: ChatSessionDocument;
    messages: ChatMessageDocument[];
    analytics: any;
  }> {
    const [session, messages] = await Promise.all([
      this.chatSessionModel.findById(new Types.ObjectId(sessionId)).exec(),
      this.chatMessageModel
        .find({ sessionId: new Types.ObjectId(sessionId) })
        .sort({ createdAt: 1 })
        .exec(),
    ]);

    if (!session) {
      throw new NotFoundException(`Sesión ${sessionId} no encontrada`);
    }

    return {
      session,
      messages,
      analytics: this.calculateDetailedAnalytics(messages),
    };
  }

  private calculateDetailedAnalytics(messages: ChatMessageDocument[]): any {
    if (messages.length === 0) {
      return {
        totalMessages: 0,
        userMessages: 0,
        aiMessages: 0,
        avgResponseTime: 0,
        sentimentDistribution: { positive: 0, neutral: 0, negative: 0, critical: 0 },
        wellnessTrend: [],
        engagementScore: 0,
        topics: [],
      };
    }

    const userMessages = messages.filter(m => m.type === MessageType.USER);
    const aiMessages = messages.filter(m => m.type === MessageType.AI);

    const responseTimes: number[] = [];
    for (let i = 1; i < messages.length; i++) {
      if (messages[i].type === MessageType.AI && messages[i - 1].type === MessageType.USER) {
        const timeDiff = new Date(messages[i].createdAt).getTime() -
          new Date(messages[i - 1].createdAt).getTime();
        responseTimes.push(timeDiff);
      }
    }

    const sentimentDistribution = { positive: 0, neutral: 0, negative: 0, critical: 0 };
    userMessages.forEach(msg => {
      if (msg.sentiment?.label && msg.sentiment.label in sentimentDistribution) {
        sentimentDistribution[msg.sentiment.label as keyof typeof sentimentDistribution]++;
      }
    });

    const wellnessTrend = messages
      .filter(m => m.wellnessImpact)
      .map(m => ({
        score: m.wellnessImpact.scoreChange,
        timestamp: m.createdAt,
      }));

    const topics = new Set<string>();
    userMessages.forEach(msg => {
      if (msg.metadata?.contextTags) {
        msg.metadata.contextTags.forEach((tag: string) => topics.add(tag));
      }
    });

    return {
      totalMessages: messages.length,
      userMessages: userMessages.length,
      aiMessages: aiMessages.length,
      avgResponseTime: responseTimes.length > 0 ?
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0,
      sentimentDistribution,
      wellnessTrend,
      engagementScore: this.calculateOverallEngagement(messages),
      topics: Array.from(topics),
      emergencyFlags: messages.filter(m => m.isEmergency).length,
      followUpNeeded: messages.filter(m => m.needsFollowUp).length,
    };
  }

  private calculateOverallEngagement(messages: ChatMessageDocument[]): number {
    if (messages.length === 0) return 0;

    let totalScore = 0;
    let count = 0;

    messages.forEach(msg => {
      if (msg.analytics?.engagementScore) {
        totalScore += msg.analytics.engagementScore;
        count++;
      }
    });

    return count > 0 ? totalScore / count : 0;
  }

  async getUserSessions(
    userId: string,
    options: {
      limit?: number;
      offset?: number;
      status?: SessionStatus;
      startDate?: Date;
      endDate?: Date;
    } = {}
  ): Promise<{ sessions: ChatSessionDocument[]; total: number }> {
    const {
      limit = 20,
      offset = 0,
      status,
      startDate,
      endDate,
    } = options;

    const query: any = { userId: new Types.ObjectId(userId) };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = startDate;
      if (endDate) query.startTime.$lte = endDate;
    }

    const [sessions, total] = await Promise.all([
      this.chatSessionModel
        .find(query)
        .sort({ startTime: -1 })
        .skip(offset)
        .limit(limit)
        .exec(),
      this.chatSessionModel.countDocuments(query),
    ]);

    return {
      sessions,
      total,
    };
  }

  async getActiveSessionsCount(): Promise<number> {
    return this.chatSessionModel.countDocuments({ status: SessionStatus.ACTIVE });
  }

  async cleanupInactiveSessions(maxInactiveMinutes: number = 30): Promise<number> {
    const cutoffTime = new Date(Date.now() - maxInactiveMinutes * 60 * 1000);

    const result = await this.chatSessionModel.updateMany(
      {
        status: SessionStatus.ACTIVE,
        lastActivity: { $lt: cutoffTime },
      },
      {
        status: SessionStatus.TIMEOUT,
        endTime: new Date(),
        duration: Date.now() - new Date('$startTime').getTime(),
      }
    );

    this.logger.log(`Sesiones inactivas limpiadas: ${result.modifiedCount}`);
    return result.modifiedCount;
  }

  async getChatAnalytics(timeRange: 'day' | 'week' | 'month'): Promise<any> {
    const now = new Date();
    let startDate: Date;

    switch (timeRange) {
      case 'day':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    const [
      totalMessages,
      totalSessions,
      activeSessions,
      emergencyCount,
      avgResponseTime,
      sentimentDistribution,
      userDistribution,
    ] = await Promise.all([
      this.chatMessageModel.countDocuments({ createdAt: { $gte: startDate } }),
      this.chatSessionModel.countDocuments({ startTime: { $gte: startDate } }),
      this.chatSessionModel.countDocuments({
        status: SessionStatus.ACTIVE,
        lastActivity: { $gte: new Date(Date.now() - 5 * 60 * 1000) }, // Últimos 5 minutos
      }),
      this.chatMessageModel.countDocuments({
        isEmergency: true,
        createdAt: { $gte: startDate },
      }),
      this.chatMessageModel.aggregate([
        {
          $match: {
            type: MessageType.AI,
            createdAt: { $gte: startDate },
            responseTime: { $gt: 0 },
          },
        },
        {
          $group: {
            _id: null,
            avg: { $avg: '$responseTime' },
          },
        },
      ]),
      this.chatMessageModel.aggregate([
        {
          $match: {
            type: MessageType.USER,
            createdAt: { $gte: startDate },
            'sentiment.label': { $exists: true },
          },
        },
        {
          $group: {
            _id: '$sentiment.label',
            count: { $sum: 1 },
          },
        },
      ]),
      this.chatMessageModel.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: '$userId',
            messageCount: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            avgMessagesPerUser: { $avg: '$messageCount' },
          },
        },
      ]),
    ]);

    const sentimentDist = sentimentDistribution.reduce((acc: Record<string, number>, curr: any) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    const userDist = userDistribution[0] || { totalUsers: 0, avgMessagesPerUser: 0 };

    return {
      timeRange,
      startDate,
      endDate: now,
      totals: {
        messages: totalMessages,
        sessions: totalSessions,
        activeSessions,
        emergencies: emergencyCount,
      },
      averages: {
        responseTime: avgResponseTime[0]?.avg || 0,
        messagesPerUser: userDist.avgMessagesPerUser,
      },
      distribution: {
        sentiment: sentimentDist,
        users: {
          total: userDist.totalUsers,
          active: activeSessions,
        },
      },
      metrics: {
        emergencyRate: totalMessages > 0 ? (emergencyCount / totalMessages) * 100 : 0,
        engagementRate: userDist.totalUsers > 0 ? (activeSessions / userDist.totalUsers) * 100 : 0,
        avgSessionDuration: await this.getAverageSessionDuration(startDate),
      },
    };
  }

  private async getAverageSessionDuration(startDate: Date): Promise<number> {
    const result = await this.chatSessionModel.aggregate([
      {
        $match: {
          startTime: { $gte: startDate },
          duration: { $gt: 0 },
        },
      },
      {
        $group: {
          _id: null,
          avg: { $avg: '$duration' },
        },
      },
    ]);

    return result[0]?.avg || 0;
  }

  async exportChatData(userId: string, format: 'json' | 'csv' = 'json'): Promise<any> {
    const [sessions, messages] = await Promise.all([
      this.chatSessionModel.find({ userId: new Types.ObjectId(userId) }).lean().exec(),
      this.chatMessageModel.find({ userId: new Types.ObjectId(userId) }).lean().exec(),
    ]);

    const data = {
      userId,
      exportDate: new Date(),
      exportId: uuidv4(),
      sessions: sessions.map(session => ({
        sessionId: session.sessionId,
        startTime: session.startTime,
        endTime: session.endTime,
        duration: session.duration,
        status: session.status,
        messageCount: session.messageCount,
        topics: session.topics,
        emotions: session.emotions,
        wellnessTrend: session.wellnessTrend,
        analytics: session.analytics,
        summary: session.summary,
      })),
      messages: messages.map(message => ({
        messageId: message.messageId,
        sessionId: message.sessionId,
        type: message.type,
        content: message.content.substring(0, 200) + (message.content.length > 200 ? '...' : ''),
        sentiment: message.sentiment,
        wellnessImpact: message.wellnessImpact,
        createdAt: message.createdAt,
        isEmergency: message.isEmergency,
        suggestedActions: message.suggestedActions,
      })),
      summary: {
        totalSessions: sessions.length,
        totalMessages: messages.length,
        firstChat: messages.length > 0 ? messages[0].createdAt : null,
        lastChat: messages.length > 0 ? messages[messages.length - 1].createdAt : null,
        emergencyCount: messages.filter(m => m.isEmergency).length,
        avgWellnessChange: this.calculateAverageWellnessChange(messages as ChatMessageDocument[]),
      },
    };

    if (format === 'csv') {
      // Implementar conversión a CSV si es necesario
      return data;
    }

    return data;
  }

  private calculateAverageWellnessChange(messages: ChatMessageDocument[]): number {
    const wellnessChanges = messages
      .filter(m => m.wellnessImpact)
      .map(m => m.wellnessImpact.scoreChange);

    if (wellnessChanges.length === 0) return 0;

    return wellnessChanges.reduce((a, b) => a + b, 0) / wellnessChanges.length;
  }

  // 🛡️ Métodos de Seguridad y Moderación
  async flagMessage(messageId: string, reason: string, flaggedBy: string): Promise<void> {
    await this.chatMessageModel.findByIdAndUpdate(new Types.ObjectId(messageId), {
      'metadata.flagged': true,
      'metadata.flagReason': reason,
      'metadata.flaggedBy': flaggedBy,
      'metadata.flaggedAt': new Date(),
    });

    this.eventEmitter.emit('chat.message.flagged', {
      messageId,
      reason,
      flaggedBy,
      timestamp: new Date(),
    });
  }

  async reviewFlaggedMessages(): Promise<ChatMessageDocument[]> {
    return this.chatMessageModel
      .find({ 'metadata.flagged': true })
      .sort({ 'metadata.flaggedAt': -1 })
      .limit(100)
      .exec();
  }

  // 🔄 Métodos de Mantenimiento
  async cleanupOldMessages(maxAgeDays: number = 90): Promise<{ deleted: number }> {
    const cutoffDate = new Date(Date.now() - maxAgeDays * 24 * 60 * 60 * 1000);

    // Para producción, considerar backup antes de eliminar
    const result = await this.chatMessageModel.deleteMany({
      createdAt: { $lt: cutoffDate },
      'metadata.flagged': { $ne: true }, // No eliminar mensajes marcados
      isEmergency: false, // No eliminar emergencias
    });

    this.logger.log(`Mensajes antiguos limpiados: ${result.deletedCount}`);
    return { deleted: result.deletedCount };
  }

  async rebuildSessionAnalytics(sessionId: string): Promise<void> {
    const session = await this.chatSessionModel.findById(new Types.ObjectId(sessionId));
    if (!session) {
      throw new NotFoundException(`Sesión ${sessionId} no encontrada`);
    }

    const messages = await this.chatMessageModel
      .find({ sessionId: new Types.ObjectId(sessionId) })
      .sort({ createdAt: 1 })
      .exec();

    const analytics = this.calculateDetailedAnalytics(messages);

    await this.chatSessionModel.findByIdAndUpdate(new Types.ObjectId(sessionId), {
      analytics: {
        avgResponseTime: analytics.avgResponseTime,
        avgMessageLength: this.calculateAverageMessageLength(messages),
        sentimentTrend: analytics.sentimentDistribution,
        wellnessChange: analytics.wellnessTrend.reduce((sum: number, trend: any) => sum + trend.score, 0),
        engagementScore: analytics.engagementScore,
        topics: analytics.topics,
      },
      messageCount: messages.length,
      wellnessTrend: messages
        .filter(m => m.wellnessImpact)
        .map(m => {
          const base = session.wellnessTrend[0] || 50;
          return base + m.wellnessImpact.scoreChange;
        }),
      topics: analytics.topics,
      emotions: this.extractAllEmotions(messages),
    });

    this.logger.log(`Analytics reconstruidos para sesión: ${sessionId}`);
  }

  private calculateAverageMessageLength(messages: ChatMessageDocument[]): number {
    if (messages.length === 0) return 0;

    const totalLength = messages.reduce((sum, msg) => sum + msg.content.length, 0);
    return totalLength / messages.length;
  }

  private extractAllEmotions(messages: ChatMessageDocument[]): string[] {
    const emotions = new Set<string>();

    messages.forEach(msg => {
      if (msg.sentiment?.emotions) {
        msg.sentiment.emotions.forEach(emotion => emotions.add(emotion));
      }
    });

    return Array.from(emotions);
  }

  // 🎯 Métodos de Prueba y Desarrollo
  async simulateChat(
    userId: string,
    conversation: Array<{ user: string; expectedSentiment?: string }>
  ): Promise<Array<{ user: string; ai: string; sentiment: any }>> {
    const results: Array<{ user: string; ai: string; sentiment: any }> = [];

    for (const turn of conversation) {
      const response = await this.processMessage(userId, turn.user, {
        metadata: { simulation: true },
      });

      results.push({
        user: turn.user,
        ai: response.response,
        sentiment: response.sentiment,
      });

      // Pequeña pausa entre mensajes
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return results;
  }

  async healthCheck(): Promise<{
    status: string;
    aiService: string;
    database: string;
    activeSessions: number;
    queueSize: number;
    timestamp: Date;
  }> {
    try {
      const [
        dbCheck,
        activeSessions,
        aiStatus,
      ] = await Promise.all([
        this.chatMessageModel.findOne().lean(),
        this.getActiveSessionsCount(),
        this.testAIService(),
      ]);

      return {
        status: 'healthy',
        aiService: aiStatus,
        database: dbCheck ? 'connected' : 'disconnected',
        activeSessions,
        queueSize: 0, // Implementar si hay cola de procesamiento
        timestamp: new Date(),
      };
    } catch (error) {
      this.logger.error('Health check failed:', error);
      return {
        status: 'unhealthy',
        aiService: 'error',
        database: 'error',
        activeSessions: 0,
        queueSize: 0,
        timestamp: new Date(),
      };
    }
  }

  private async testAIService(): Promise<string> {
    if (!this.model) {
      return 'simulation_mode';
    }

    try {
      const testPrompt = 'Hola, ¿cómo estás?';
      const result = await this.model.generateContent(testPrompt);
      await result.response;
      return 'available';
    } catch (error) {
      this.logger.error('AI service test failed:', error);
      return 'unavailable';
    }
  }
}