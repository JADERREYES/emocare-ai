// emocare-mobile/src/components/MeditationPlayer.js
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    Animated,
    Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const MeditationPlayer = ({ meditation, onClose, onComplete }) => {
    const [isPlaying, setIsPlaying] = useState(true);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(meditation.duration * 60); // Convertir a segundos
    const [isBuffering, setIsBuffering] = useState(false);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        // Animación de entrada
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();

        // Iniciar temporizador si está reproduciendo
        let timer;
        if (isPlaying && currentTime < duration) {
            timer = setInterval(() => {
                setCurrentTime(prev => {
                    if (prev >= duration - 1) {
                        clearInterval(timer);
                        onComplete?.();
                        return duration;
                    }
                    return prev + 1;
                });
            }, 1000);
        }

        return () => {
            if (timer) clearInterval(timer);
        };
    }, [isPlaying, duration, fadeAnim]);

    // Animación de pulso
    useEffect(() => {
        if (isPlaying) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.1,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 1000,
                        easing: Easing.inOut(Easing.ease),
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isPlaying, pulseAnim]);

    const handlePlayPause = () => {
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (value) => {
        setCurrentTime(value);
    };

    const handleSkipForward = () => {
        setCurrentTime(prev => Math.min(duration, prev + 30));
    };

    const handleSkipBackward = () => {
        setCurrentTime(prev => Math.max(0, prev - 30));
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const getProgressPercentage = () => {
        return (currentTime / duration) * 100;
    };

    return (
        <Animated.View
            style={[
                styles.container,
                { opacity: fadeAnim, transform: [{ scale: fadeAnim }] }
            ]}
        >
            <LinearGradient
                colors={['#0F172A', '#1E293B']}
                style={styles.gradientBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={28} color="white" />
                    </TouchableOpacity>

                    <View style={styles.meditationInfo}>
                        <Text style={styles.meditationTitle}>{meditation.title}</Text>
                        <Text style={styles.meditationInstructor}>
                            Guiado por {meditation.instructor}
                        </Text>
                    </View>

                    <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>
                            {formatTime(duration)}
                        </Text>
                    </View>
                </View>

                {/* Visualización de meditación */}
                <View style={styles.visualizationContainer}>
                    <Animated.View
                        style={[
                            styles.breathingCircle,
                            { transform: [{ scale: pulseAnim }] }
                        ]}
                    >
                        <View style={styles.innerCircle}>
                            <MaterialCommunityIcons
                                name={isPlaying ? 'pause' : 'play'}
                                size={40}
                                color="white"
                            />
                        </View>
                    </Animated.View>

                    <Text style={styles.breathingText}>
                        {isPlaying ? 'Sigue tu respiración...' : 'En pausa'}
                    </Text>

                    <View style={styles.breathingGuide}>
                        <Text style={styles.breathingGuideText}>
                            {isPlaying ? 'INHALA...' : 'PAUSA'}
                        </Text>
                        <Text style={styles.breathingGuideSubtext}>
                            {isPlaying ? 'Exhala lentamente' : 'Presiona play para continuar'}
                        </Text>
                    </View>
                </View>

                {/* Controles */}
                <View style={styles.controlsContainer}>
                    {/* Barra de progreso */}
                    <View style={styles.progressContainer}>
                        <Text style={styles.timeText}>{formatTime(currentTime)}</Text>

                        <Slider
                            style={styles.slider}
                            value={currentTime}
                            minimumValue={0}
                            maximumValue={duration}
                            onSlidingComplete={handleSeek}
                            minimumTrackTintColor="#8B5CF6"
                            maximumTrackTintColor="#475569"
                            thumbTintColor="#8B5CF6"
                        />

                        <Text style={styles.timeText}>{formatTime(duration)}</Text>
                    </View>

                    {/* Controles de reproducción */}
                    <View style={styles.playbackControls}>
                        <TouchableOpacity
                            style={styles.controlButton}
                            onPress={handleSkipBackward}
                        >
                            <Ionicons name="play-back" size={28} color="#CBD5E1" />
                            <Text style={styles.controlButtonText}>30s</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.playButton}
                            onPress={handlePlayPause}
                        >
                            <Ionicons
                                name={isPlaying ? 'pause' : 'play'}
                                size={40}
                                color="white"
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.controlButton}
                            onPress={handleSkipForward}
                        >
                            <Ionicons name="play-forward" size={28} color="#CBD5E1" />
                            <Text style={styles.controlButtonText}>30s</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Controles adicionales */}
                    <View style={styles.additionalControls}>
                        <TouchableOpacity style={styles.additionalButton}>
                            <Ionicons name="volume-medium" size={24} color="#CBD5E1" />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.additionalButton}>
                            <Ionicons name="speedometer" size={24} color="#CBD5E1" />
                            <Text style={styles.additionalButtonText}>1x</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.additionalButton}>
                            <Ionicons name="timer" size={24} color="#CBD5E1" />
                            <Text style={styles.additionalButtonText}>Fin</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.additionalButton}>
                            <Ionicons name="heart-outline" size={24} color="#CBD5E1" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Indicador de progreso */}
                <View style={styles.progressIndicator}>
                    <View style={styles.progressBarBackground}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { width: `${getProgressPercentage()}%` }
                            ]}
                        />
                    </View>
                    <Text style={styles.progressText}>
                        {Math.round(getProgressPercentage())}% completado
                    </Text>
                </View>

                {/* Instrucciones */}
                <View style={styles.instructionsContainer}>
                    <Text style={styles.instructionsTitle}>Consejo para esta sesión:</Text>
                    <Text style={styles.instructionsText}>
                        {meditation.instructions ||
                            'Permite que los sonidos te envuelvan. Si tu mente divaga, gentilmente regresa tu atención a la respiración.'}
                    </Text>
                </View>
            </LinearGradient>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    gradientBackground: {
        flex: 1,
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 50,
        paddingBottom: 20,
    },
    closeButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    meditationInfo: {
        flex: 1,
        alignItems: 'center',
    },
    meditationTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        textAlign: 'center',
        marginBottom: 4,
    },
    meditationInstructor: {
        fontSize: 14,
        color: '#CBD5E1',
        textAlign: 'center',
    },
    durationBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
    },
    durationText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    visualizationContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    breathingCircle: {
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(139, 92, 246, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    innerCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(139, 92, 246, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    breathingText: {
        fontSize: 18,
        color: 'white',
        marginBottom: 20,
        fontWeight: '500',
    },
    breathingGuide: {
        alignItems: 'center',
    },
    breathingGuideText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#8B5CF6',
        marginBottom: 8,
    },
    breathingGuideSubtext: {
        fontSize: 16,
        color: '#CBD5E1',
        textAlign: 'center',
    },
    controlsContainer: {
        marginBottom: 30,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    timeText: {
        color: 'white',
        fontSize: 14,
        width: 50,
        textAlign: 'center',
    },
    slider: {
        flex: 1,
        height: 40,
    },
    playbackControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30,
    },
    controlButton: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    controlButtonText: {
        color: '#CBD5E1',
        fontSize: 12,
        marginTop: 4,
    },
    playButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#8B5CF6',
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 40,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    additionalControls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    additionalButton: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    additionalButtonText: {
        color: '#CBD5E1',
        fontSize: 12,
        marginTop: 4,
    },
    progressIndicator: {
        alignItems: 'center',
        marginBottom: 30,
    },
    progressBarBackground: {
        width: width - 40,
        height: 4,
        backgroundColor: '#475569',
        borderRadius: 2,
        marginBottom: 8,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#8B5CF6',
        borderRadius: 2,
    },
    progressText: {
        color: '#CBD5E1',
        fontSize: 14,
    },
    instructionsContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 16,
        padding: 20,
    },
    instructionsTitle: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    instructionsText: {
        color: '#CBD5E1',
        fontSize: 14,
        lineHeight: 20,
    },
});

export default MeditationPlayer;