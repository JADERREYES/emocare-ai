// emocare-mobile/src/components/MessageBubble.js
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { formatTime } from '../utils/dateUtils';

const MessageBubble = ({ message, onFeedback }) => {
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackGiven, setFeedbackGiven] = useState(false);

    const isAI = message.sender === 'ai';

    const handleLongPress = () => {
        if (isAI && !feedbackGiven) {
            setShowFeedback(true);
            setTimeout(() => setShowFeedback(false), 3000);
        }
    };

    const handleFeedback = (positive) => {
        setFeedbackGiven(true);
        setShowFeedback(false);
        if (onFeedback) {
            onFeedback(positive);
        }
    };

    const handleCopy = () => {
        // Implementar lógica de copiado
        Alert.alert('Copiado', 'Mensaje copiado al portapapeles');
    };

    return (
        <View style={[
            styles.container,
            isAI ? styles.aiContainer : styles.userContainer,
        ]}>
            {/* Avatar */}
            <View style={[
                styles.avatar,
                isAI ? styles.aiAvatar : styles.userAvatar,
            ]}>
                <Ionicons
                    name={isAI ? 'sparkles' : 'person'}
                    size={16}
                    color={isAI ? '#7C3AED' : '#4F46E5'}
                />
            </View>

            {/* Bubble */}
            <TouchableOpacity
                style={[
                    styles.bubble,
                    isAI ? styles.aiBubble : styles.userBubble,
                    message.type === 'quick_reply' && styles.quickReplyBubble,
                ]}
                onLongPress={handleLongPress}
                activeOpacity={0.9}
                delayLongPress={500}
            >
                <Text style={[
                    styles.messageText,
                    isAI ? styles.aiMessageText : styles.userMessageText,
                ]}>
                    {message.text}
                </Text>

                <View style={styles.timestampContainer}>
                    <Text style={styles.timestamp}>
                        {formatTime(message.timestamp)}
                    </Text>
                </View>

                {/* Feedback buttons (solo para mensajes AI) */}
                {isAI && showFeedback && !feedbackGiven && (
                    <View style={styles.feedbackContainer}>
                        <Text style={styles.feedbackText}>¿Esta respuesta fue útil?</Text>
                        <View style={styles.feedbackButtons}>
                            <TouchableOpacity
                                style={[styles.feedbackButton, styles.positiveButton]}
                                onPress={() => handleFeedback(true)}
                            >
                                <Ionicons name="thumbs-up" size={16} color="white" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.feedbackButton, styles.negativeButton]}
                                onPress={() => handleFeedback(false)}
                            >
                                <Ionicons name="thumbs-down" size={16} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Feedback given indicator */}
                {isAI && feedbackGiven && (
                    <View style={styles.feedbackGivenContainer}>
                        <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                        <Text style={styles.feedbackGivenText}>¡Gracias por tu feedback!</Text>
                    </View>
                )}

                {/* Quick replies */}
                {message.quickReplies && message.quickReplies.length > 0 && (
                    <View style={styles.quickRepliesContainer}>
                        <Text style={styles.quickRepliesTitle}>Respuestas rápidas:</Text>
                        {message.quickReplies.map((reply, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.quickReplyButton}
                                onPress={() => {
                                    // La lógica para manejar quick replies está en el padre
                                }}
                            >
                                <Text style={styles.quickReplyText}>{reply}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </TouchableOpacity>

            {/* Copy button (solo para mensajes AI) */}
            {isAI && (
                <TouchableOpacity
                    style={styles.copyButton}
                    onPress={handleCopy}
                >
                    <Ionicons name="copy-outline" size={16} color="#9CA3AF" />
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: 16,
        maxWidth: '85%',
    },
    aiContainer: {
        alignSelf: 'flex-start',
    },
    userContainer: {
        alignSelf: 'flex-end',
        flexDirection: 'row-reverse',
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
    },
    aiAvatar: {
        backgroundColor: '#EDE9FE',
        marginRight: 8,
    },
    userAvatar: {
        backgroundColor: '#E0E7FF',
        marginLeft: 8,
    },
    bubble: {
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 12,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 1,
    },
    aiBubble: {
        backgroundColor: 'white',
        borderBottomLeftRadius: 4,
    },
    userBubble: {
        backgroundColor: '#4F46E5',
        borderBottomRightRadius: 4,
    },
    quickReplyBubble: {
        borderBottomLeftRadius: 20,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    aiMessageText: {
        color: '#1F2937',
    },
    userMessageText: {
        color: 'white',
    },
    timestampContainer: {
        marginTop: 4,
        alignItems: 'flex-end',
    },
    timestamp: {
        fontSize: 11,
        opacity: 0.6,
    },
    feedbackContainer: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    feedbackText: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 8,
    },
    feedbackButtons: {
        flexDirection: 'row',
    },
    feedbackButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    positiveButton: {
        backgroundColor: '#10B981',
    },
    negativeButton: {
        backgroundColor: '#EF4444',
    },
    feedbackGivenContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        padding: 8,
        backgroundColor: '#ECFDF5',
        borderRadius: 12,
    },
    feedbackGivenText: {
        fontSize: 12,
        color: '#065F46',
        marginLeft: 6,
    },
    quickRepliesContainer: {
        marginTop: 12,
    },
    quickRepliesTitle: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 8,
    },
    quickReplyButton: {
        backgroundColor: '#F3F4F6',
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginBottom: 6,
        alignSelf: 'flex-start',
    },
    quickReplyText: {
        fontSize: 14,
        color: '#4F46E5',
        fontWeight: '500',
    },
    copyButton: {
        alignSelf: 'flex-start',
        padding: 8,
        marginLeft: 4,
    },
});

export default MessageBubble;