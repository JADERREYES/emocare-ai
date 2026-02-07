// emocare-mobile/src/screens/HomeScreen.js
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../hooks/useAuth';
import { useWellness } from '../hooks/useWellness';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import WellnessChart from '../components/WellnessChart';
import DailyCheckIn from '../components/DailyCheckIn';
import QuickActions from '../components/QuickActions';
import { getGreeting } from '../utils/timeUtils';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
    const { user } = useAuth();
    const { wellnessScore, emotionalState, streakDays, loadData } = useWellness();
    const [refreshing, setRefreshing] = useState(false);
    const [greeting, setGreeting] = useState({ text: '', emoji: '' });

    useEffect(() => {
        updateGreeting();
        const interval = setInterval(updateGreeting, 60000); // Actualizar cada minuto
        return () => clearInterval(interval);
    }, []);

    const updateGreeting = () => {
        setGreeting(getGreeting());
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const getEmotionalStateColor = () => {
        switch (emotionalState) {
            case 'high': return '#10B981';
            case 'medium': return '#F59E0B';
            case 'low': return '#EF4444';
            default: return '#6B7280';
        }
    };

    const getEmotionalStateText = () => {
        switch (emotionalState) {
            case 'high': return 'Alto';
            case 'medium': return 'Medio';
            case 'low': return 'Bajo';
            default: return 'Indefinido';
        }
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            {/* Header con saludo */}
            <LinearGradient
                colors={['#4F46E5', '#7C3AED']}
                style={styles.header}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.headerContent}>
                    <View style={styles.greetingContainer}>
                        <Text style={styles.greetingText}>
                            {greeting.text}, {user?.name?.split(' ')[0] || 'Usuario'}! {greeting.emoji}
                        </Text>
                        <Text style={styles.greetingSubtext}>
                            ¿Cómo te sientes hoy?
                        </Text>
                    </View>

                    <View style={styles.streakContainer}>
                        <View style={styles.streakBadge}>
                            <Ionicons name="flame" size={24} color="#F97316" />
                            <Text style={styles.streakText}>{streakDays} días</Text>
                        </View>
                    </View>
                </View>
            </LinearGradient>

            {/* Wellness Card */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Tu Bienestar Emocional</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Stats')}>
                        <Text style={styles.seeAllText}>Ver detalles</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.wellnessContainer}>
                    <View style={styles.wellnessScoreContainer}>
                        <View style={styles.scoreCircle}>
                            <LinearGradient
                                colors={getScoreGradient(wellnessScore)}
                                style={styles.scoreCircleGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Text style={styles.scoreText}>{wellnessScore}</Text>
                                <Text style={styles.scoreSubtext}>/100</Text>
                            </LinearGradient>
                        </View>

                        <View style={styles.wellnessInfo}>
                            <Text style={styles.scoreLabel}>Puntuación actual</Text>
                            <View style={styles.emotionalStateBadge}>
                                <View
                                    style={[
                                        styles.emotionalStateDot,
                                        { backgroundColor: getEmotionalStateColor() }
                                    ]}
                                />
                                <Text style={styles.emotionalStateText}>
                                    {getEmotionalStateText()}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <WellnessChart />
                </View>
            </View>

            {/* Check-in Diario */}
            <DailyCheckIn />

            {/* Acciones Rápidas */}
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Acciones Rápidas</Text>
                <QuickActions navigation={navigation} />
            </View>

            {/* Insights */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Insights del Día</Text>
                    <MaterialCommunityIcons name="lightbulb-on" size={24} color="#F59E0B" />
                </View>

                <View style={styles.insightsContainer}>
                    {getDailyInsights(wellnessScore).map((insight, index) => (
                        <View key={index} style={styles.insightItem}>
                            <View style={styles.insightIconContainer}>
                                <Ionicons name={insight.icon} size={20} color={insight.color} />
                            </View>
                            <View style={styles.insightTextContainer}>
                                <Text style={styles.insightTitle}>{insight.title}</Text>
                                <Text style={styles.insightDescription}>{insight.description}</Text>
                            </View>
                        </View>
                    ))}
                </View>
            </View>

            {/* Recomendación Personalizada */}
            <LinearGradient
                colors={['#0EA5E9', '#3B82F6']}
                style={styles.recommendationCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.recommendationContent}>
                    <View>
                        <Text style={styles.recommendationTitle}>
                            {getRecommendationTitle(wellnessScore)}
                        </Text>
                        <Text style={styles.recommendationDescription}>
                            {getRecommendationDescription(wellnessScore)}
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.recommendationButton}
                        onPress={() => navigation.navigate('Meditaciones')}
                    >
                        <Text style={styles.recommendationButtonText}>
                            {getRecommendationAction(wellnessScore)}
                        </Text>
                        <Ionicons name="arrow-forward" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </ScrollView>
    );
};

// Helper functions
const getScoreGradient = (score) => {
    if (score >= 70) return ['#10B981', '#34D399'];
    if (score >= 40) return ['#F59E0B', '#FBBF24'];
    return ['#EF4444', '#F87171'];
};

const getDailyInsights = (score) => {
    if (score >= 70) {
        return [
            {
                icon: 'bed',
                color: '#8B5CF6',
                title: 'Patrón de sueño óptimo',
                description: 'Tu calidad de sueño ha mejorado un 20% esta semana',
            },
            {
                icon: 'fitness',
                color: '#10B981',
                title: 'Actividad física consistente',
                description: 'Has mantenido ejercicio regular por 7 días seguidos',
            },
        ];
    } else if (score >= 40) {
        return [
            {
                icon: 'alert-circle',
                color: '#F59E0B',
                title: 'Nivel de estrés moderado',
                description: 'Considera técnicas de respiración para el estrés',
            },
            {
                icon: 'cafe',
                color: '#F97316',
                title: 'Consumo de cafeína',
                description: 'Reducir café después de las 3pm puede mejorar el sueño',
            },
        ];
    } else {
        return [
            {
                icon: 'heart-circle',
                color: '#EF4444',
                title: 'Necesita atención',
                description: 'Tu wellness score está bajo. Te recomendamos apoyo adicional',
            },
            {
                icon: 'chatbubbles',
                color: '#3B82F6',
                title: 'Habla con EmoCare',
                description: 'Nuestro asistente AI puede ayudarte ahora',
            },
        ];
    }
};

const getRecommendationTitle = (score) => {
    if (score >= 70) return '¡Excelente progreso!';
    if (score >= 40) return 'Mantén el equilibrio';
    return 'Te podemos ayudar';
};

const getRecommendationDescription = (score) => {
    if (score >= 70) return 'Continúa con tus hábitos saludables. ¿Listo para un nuevo desafío?';
    if (score >= 40) return 'Pequeños cambios pueden hacer una gran diferencia';
    return 'Tenemos recursos diseñados para momentos difíciles';
};

const getRecommendationAction = (score) => {
    if (score >= 70) return 'Explorar avanzado';
    if (score >= 40) return 'Ver ejercicios';
    return 'Obtener ayuda';
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greetingContainer: {
        flex: 1,
    },
    greetingText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 5,
    },
    greetingSubtext: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.9)',
    },
    streakContainer: {
        marginLeft: 10,
    },
    streakBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    streakText: {
        color: 'white',
        fontWeight: '600',
        marginLeft: 5,
        fontSize: 16,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 20,
        marginHorizontal: 20,
        marginTop: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1F2937',
    },
    seeAllText: {
        color: '#4F46E5',
        fontSize: 14,
        fontWeight: '500',
    },
    wellnessContainer: {
        marginTop: 10,
    },
    wellnessScoreContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    scoreCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        overflow: 'hidden',
    },
    scoreCircleGradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scoreText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    scoreSubtext: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    wellnessInfo: {
        marginLeft: 20,
    },
    scoreLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 8,
    },
    emotionalStateBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        alignSelf: 'flex-start',
    },
    emotionalStateDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    emotionalStateText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1F2937',
    },
    insightsContainer: {
        marginTop: 10,
    },
    insightItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 15,
    },
    insightIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    insightTextContainer: {
        flex: 1,
    },
    insightTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 2,
    },
    insightDescription: {
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 20,
    },
    recommendationCard: {
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 40,
        borderRadius: 20,
        padding: 25,
    },
    recommendationContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    recommendationTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 5,
    },
    recommendationDescription: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.9)',
        maxWidth: '70%',
    },
    recommendationButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    recommendationButtonText: {
        color: 'white',
        fontWeight: '600',
        marginRight: 8,
    },
});

export default HomeScreen;