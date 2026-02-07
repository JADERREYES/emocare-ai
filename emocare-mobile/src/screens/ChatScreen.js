// emocare-mobile/src/screens/ChatScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useWebSocket } from '../hooks/useWebSocket';
import { useAuth } from '../hooks/useAuth';
import { useWellness } from '../hooks/useWellness';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MessageBubble from '../components/MessageBubble';
import TypingIndicator from '../components/TypingIndicator';
import QuickReplies from '../components/QuickReplies';

const ChatScreen = () => {
    const { user } = useAuth();
    const { wellnessScore } = useWellness();
    const { sendMessage, lastMessage, isConnected } = useWebSocket();

    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [quickReplies, setQuickReplies] = useState([]);
    const [suggestions, setSuggestions] = useState([
        'Me siento ansioso',
        '¿Ejercicios para relajarme?',
        'Quiero mejorar mi estado de ánimo',
        'Necesito hablar con alguien',
    ]);

    const flatListRef = useRef(null);

    // Mensaje de bienvenida inicial
    useEffect(() => {
        const welcomeMessage = {
            id: '1',
            text: `¡Hola ${user?.name?.split(' ')[0] || 'amigo/a'}! Soy EmoCare, tu asistente de bienestar emocional. ¿En qué puedo ayudarte hoy?`,
            sender: 'ai',
            timestamp: new Date(),
            type: 'text',
        };

        setMessages([welcomeMessage]);
        setQuickReplies([
            'Me siento estresado',
            '¿Cómo puedo dormir mejor?',
            'Quiero meditar',
            'Necesito motivación',
        ]);
    }, [user]);

    // Procesar mensajes del WebSocket
    useEffect(() => {
        if (!lastMessage) return;

        try {
            const message = JSON.parse(lastMessage.data);

            switch (message.type) {
                case 'ai_response':
                    addAIMessage(message.data.response, message.data.quickReplies);
                    setIsTyping(false);
                    break;

                case 'typing_indicator':
                    setIsTyping(message.data.isTyping);
                    break;

                case 'wellness_update':
                    // Actualizar wellness score si viene
                    if (message.data.wellnessScore) {
                        // Actualizar en contexto de wellness
                    }
                    break;
            }
        } catch (error) {
            console.error('Error processing message:', error);
        }
    }, [lastMessage]);

    const scrollToBottom = () => {
        if (flatListRef.current) {
            flatListRef.current.scrollToEnd({ animated: true });
        }
    };

    const addUserMessage = (text) => {
        const newMessage = {
            id: Date.now().toString(),
            text,
            sender: 'user',
            timestamp: new Date(),
            type: 'text',
        };

        setMessages(prev => [...prev, newMessage]);
        setInputText('');

        // Enviar al backend
        sendMessage('user_message', {
            userId: user.id,
            message: text,
            wellnessScore: wellnessScore,
            timestamp: new Date(),
        });

        // Mostrar indicador de typing
        setIsTyping(true);

        // Scroll automático
        setTimeout(scrollToBottom, 100);
    };

    const addAIMessage = (text, replies = []) => {
        const newMessage = {
            id: Date.now().toString(),
            text,
            sender: 'ai',
            timestamp: new Date(),
            type: 'text',
        };

        setMessages(prev => [...prev, newMessage]);
        setQuickReplies(replies);

        // Scroll automático
        setTimeout(scrollToBottom, 100);
    };

    const handleSend = () => {
        if (!inputText.trim()) return;
        addUserMessage(inputText);
    };

    const handleQuickReply = (text) => {
        addUserMessage(text);
    };

    const handleSuggestionPress = (suggestion) => {
        addUserMessage(suggestion);
    };

    const handleVoiceInput = () => {
        Alert.alert(
            'Entrada de voz',
            'La funcionalidad de voz estará disponible pronto.',
            [{ text: 'OK' }]
        );
    };

    const renderMessage = ({ item }) => (
        <MessageBubble
            message={item}
            onFeedback={(positive) => handleFeedback(item.id, positive)}
        />
    );

    const handleFeedback = (messageId, positive) => {
        sendMessage('chat_feedback', {
            messageId,
            feedback: positive ? 'positive' : 'negative',
            userId: user.id,
        });

        // Mostrar confirmación
        const feedbackText = positive ?
            '¡Gracias por tu feedback!' :
            'Lamentamos que no te haya gustado. Mejoraremos.';

        addAIMessage(feedbackText);
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            {/* Header */}
            <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View style={styles.aiInfo}>
                        <View style={styles.aiAvatar}>
                            <Ionicons name="sparkles" size={24} color="white" />
                        </View>
                        <View>
                            <Text style={styles.aiName}>EmoCare Assistant</Text>
                            <View style={styles.statusContainer}>
                                <View
                                    style={[
                                        styles.statusDot,
                                        { backgroundColor: isConnected ? '#10B981' : '#EF4444' }
                                    ]}
                                />
                                <Text style={styles.statusText}>
                                    {isConnected ? 'En línea' : 'Conectando...'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity style={styles.helpButton}>
                        <Ionicons name="help-circle-outline" size={24} color="white" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            {/* Lista de Mensajes */}
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={item => item.id}
                style={styles.messagesList}
                contentContainerStyle={styles.messagesContent}
                onContentSizeChange={scrollToBottom}
                ListFooterComponent={
                    <View style={styles.footerContainer}>
                        {isTyping && <TypingIndicator />}
                        {quickReplies.length > 0 && (
                            <QuickReplies
                                replies={quickReplies}
                                onPress={handleQuickReply}
                            />
                        )}
                    </View>
                }
            />

            {/* Sugerencias */}
            {suggestions.length > 0 && messages.length <= 3 && (
                <View style={styles.suggestionsContainer}>
                    <Text style={styles.suggestionsTitle}>Puedes preguntar:</Text>
                    <View style={styles.suggestionsList}>
                        {suggestions.map((suggestion, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.suggestionButton}
                                onPress={() => handleSuggestionPress(suggestion)}
                            >
                                <Text style={styles.suggestionText}>{suggestion}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}

            {/* Input */}
            <View style={styles.inputContainer}>
                <TouchableOpacity
                    style={styles.voiceButton}
                    onPress={handleVoiceInput}
                >
                    <MaterialCommunityIcons name="microphone" size={24} color="#4F46E5" />
                </TouchableOpacity>

                <TextInput
                    style={styles.textInput}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Escribe tu mensaje..."
                    placeholderTextColor="#9CA3AF"
                    multiline
                    maxLength={500}
                />

                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        !inputText.trim() && styles.sendButtonDisabled
                    ]}
                    onPress={handleSend}
                    disabled={!inputText.trim()}
                >
                    <Ionicons
                        name="send"
                        size={20}
                        color={inputText.trim() ? 'white' : '#9CA3AF'}
                    />
                </TouchableOpacity>
            </View>

            {/* Nota */}
            <Text style={styles.disclaimer}>
                EmoCare está diseñado para apoyo emocional. En caso de emergencia, contacta a un profesional de la salud.
            </Text>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        paddingTop: 50,
        paddingBottom: 15,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    aiInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    aiAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    aiName: {
        fontSize: 18,
        fontWeight: '600',
        color: 'white',
        marginBottom: 2,
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    helpButton: {
        padding: 8,
    },
    messagesList: {
        flex: 1,
    },
    messagesContent: {
        paddingHorizontal: 15,
        paddingVertical: 20,
        paddingBottom: 10,
    },
    footerContainer: {
        marginTop: 10,
    },
    suggestionsContainer: {
        marginHorizontal: 15,
        marginBottom: 15,
    },
    suggestionsTitle: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 8,
        fontWeight: '500',
    },
    suggestionsList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    suggestionButton: {
        backgroundColor: '#E0E7FF',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        marginRight: 8,
        marginBottom: 8,
    },
    suggestionText: {
        color: '#4F46E5',
        fontSize: 14,
        fontWeight: '500',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: 15,
        paddingVertical: 12,
        backgroundColor: 'white',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    voiceButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    textInput: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingVertical: 12,
        maxHeight: 100,
        fontSize: 16,
        color: '#1F2937',
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#4F46E5',
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    sendButtonDisabled: {
        backgroundColor: '#F3F4F6',
    },
    disclaimer: {
        fontSize: 11,
        color: '#9CA3AF',
        textAlign: 'center',
        paddingHorizontal: 30,
        paddingBottom: Platform.OS === 'ios' ? 30 : 15,
        paddingTop: 10,
    },
});

export default ChatScreen;