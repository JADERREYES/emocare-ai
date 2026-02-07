"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Play,
    Pause,
    Volume2,
    Clock,
    Heart,
    Target,
    Moon,
    Cloud,
    Trees,
    Waves,
    Search,
    CheckCircle
} from 'lucide-react';
import { useWellness } from '@/hooks/useWellness';

interface Meditation {
    id: string;
    title: string;
    description: string;
    duration: number;
    category: 'anxiety' | 'sleep' | 'focus' | 'stress' | 'mindfulness';
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    audioUrl: string;
    imageUrl: string;
    instructor: string;
    plays: number;
    rating: number;
    tags: string[];
}

interface Category {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count: number;
}

const MeditationsPage = () => {
    const [meditations, setMeditations] = useState<Meditation[]>([]);
    const [selectedMeditation, setSelectedMeditation] = useState<Meditation | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const { wellnessScore } = useWellness();
    const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

    // Cargar meditaciones de ejemplo
    useEffect(() => {
        const mockMeditations: Meditation[] = [
            {
                id: '1',
                title: 'Respiración para la Ansiedad',
                description: 'Técnica de respiración profunda para calmar la ansiedad en momentos de estrés.',
                duration: 5,
                category: 'anxiety',
                difficulty: 'beginner',
                audioUrl: '/audio/breathing-1.mp3',
                imageUrl: '/images/meditation-1.jpg',
                instructor: 'Dra. Elena Martínez',
                plays: 12450,
                rating: 4.8,
                tags: ['ansiedad', 'respiración', 'calma', '5min'],
            },
            {
                id: '2',
                title: 'Meditación para Dormir',
                description: 'Guía suave para preparar cuerpo y mente para un sueño reparador.',
                duration: 15,
                category: 'sleep',
                difficulty: 'beginner',
                audioUrl: '/audio/sleep-1.mp3',
                imageUrl: '/images/meditation-2.jpg',
                instructor: 'Luis Fernández',
                plays: 8920,
                rating: 4.9,
                tags: ['sueño', 'relajación', 'noche', 'insomnio'],
            },
            {
                id: '3',
                title: 'Mindfulness Matutino',
                description: 'Empieza tu día con claridad mental y enfoque renovado.',
                duration: 10,
                category: 'focus',
                difficulty: 'intermediate',
                audioUrl: '/audio/morning-1.mp3',
                imageUrl: '/images/meditation-3.jpg',
                instructor: 'Ana García',
                plays: 15600,
                rating: 4.7,
                tags: ['mañana', 'enfoque', 'productividad', 'clarity'],
            },
            {
                id: '4',
                title: 'Alivio del Estrés',
                description: 'Libera la tensión acumulada y encuentra tu centro.',
                duration: 20,
                category: 'stress',
                difficulty: 'intermediate',
                audioUrl: '/audio/stress-1.mp3',
                imageUrl: '/images/meditation-4.jpg',
                instructor: 'Carlos Rodríguez',
                plays: 10500,
                rating: 4.6,
                tags: ['estrés', 'tensión', 'liberación', 'calma'],
            },
            {
                id: '5',
                title: 'Meditación de Compasión',
                description: 'Cultiva amor propio y compasión hacia los demás.',
                duration: 12,
                category: 'mindfulness',
                difficulty: 'advanced',
                audioUrl: '/audio/compassion-1.mp3',
                imageUrl: '/images/meditation-5.jpg',
                instructor: 'María López',
                plays: 7200,
                rating: 4.9,
                tags: ['compasión', 'amor', 'bondad', 'conexión'],
            },
        ];

        setMeditations(mockMeditations);
    }, []);

    // Inicializar audio
    useEffect(() => {
        if (selectedMeditation) {
            const audio = new Audio(selectedMeditation.audioUrl);
            setAudioElement(audio);

            const handleTimeUpdate = () => {
                setCurrentTime(audio.currentTime);
            };

            const handleEnded = () => {
                setIsPlaying(false);
                setCurrentTime(0);
            };

            audio.addEventListener('timeupdate', handleTimeUpdate);
            audio.addEventListener('ended', handleEnded);

            return () => {
                audio.removeEventListener('timeupdate', handleTimeUpdate);
                audio.removeEventListener('ended', handleEnded);
                audio.pause();
                setAudioElement(null);
            };
        }
    }, [selectedMeditation]);

    // Controlar reproducción
    useEffect(() => {
        if (audioElement) {
            if (isPlaying) {
                audioElement.play().catch(console.error);
            } else {
                audioElement.pause();
            }
        }
    }, [isPlaying, audioElement]);

    // Categorías con useMemo
    const categories = useMemo((): Category[] => [
        { id: 'all', label: 'Todas', icon: CheckCircle, count: meditations.length },
        { id: 'anxiety', label: 'Ansiedad', icon: Heart, count: meditations.filter(m => m.category === 'anxiety').length },
        { id: 'sleep', label: 'Sueño', icon: Moon, count: meditations.filter(m => m.category === 'sleep').length },
        { id: 'focus', label: 'Enfoque', icon: Target, count: meditations.filter(m => m.category === 'focus').length },
        { id: 'stress', label: 'Estrés', icon: Cloud, count: meditations.filter(m => m.category === 'stress').length },
        { id: 'mindfulness', label: 'Mindfulness', icon: Trees, count: meditations.filter(m => m.category === 'mindfulness').length },
    ], [meditations]);

    // Filtrar meditaciones
    const filteredMeditations = useMemo(() =>
        meditations.filter(meditation => {
            if (selectedCategory !== 'all' && meditation.category !== selectedCategory) {
                return false;
            }

            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                return meditation.title.toLowerCase().includes(term) ||
                    meditation.description.toLowerCase().includes(term) ||
                    meditation.tags.some(tag => tag.toLowerCase().includes(term));
            }

            return true;
        }),
        [meditations, selectedCategory, searchTerm]
    );

    // Recomendaciones basadas en wellness score
    const recommendedMeditations = useMemo(() => {
        if (wellnessScore === null || wellnessScore === undefined) return [];

        if (wellnessScore >= 70) {
            return filteredMeditations.filter(m => m.category === 'mindfulness' || m.category === 'focus');
        } else if (wellnessScore >= 40) {
            return filteredMeditations.filter(m => m.category === 'stress' || m.category === 'anxiety');
        } else {
            return filteredMeditations.filter(m => m.category === 'anxiety' || m.category === 'sleep');
        }
    }, [filteredMeditations, wellnessScore]);

    // Iniciar meditación
    const startMeditation = useCallback((meditation: Meditation) => {
        if (audioElement) {
            audioElement.pause();
        }
        setSelectedMeditation(meditation);
        setIsPlaying(true);
        setCurrentTime(0);
    }, [audioElement]);

    // Formatear tiempo
    const formatTime = useCallback((seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }, []);

    // Obtener icono de categoría
    const getCategoryIcon = useCallback((category: string) => {
        switch (category) {
            case 'anxiety': return Heart;
            case 'sleep': return Moon;
            case 'focus': return Target;
            case 'stress': return Cloud;
            case 'mindfulness': return Trees;
            default: return Waves;
        }
    }, []);

    // Manejar cambio de tiempo
    const handleSeek = useCallback((seconds: number) => {
        if (audioElement) {
            audioElement.currentTime = Math.max(0, Math.min(audioElement.duration, seconds));
            setCurrentTime(audioElement.currentTime);
        }
    }, [audioElement]);

    // Limpiar audio al desmontar
    useEffect(() => {
        return () => {
            if (audioElement) {
                audioElement.pause();
            }
        };
    }, [audioElement]);

    const totalDuration = selectedMeditation ? selectedMeditation.duration * 60 : 0;
    const progress = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

    return (
        <div className="space-y-6 p-4 md:p-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-6 text-white">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">Meditaciones Guiadas</h1>
                <p className="opacity-90 text-sm md:text-base">
                    Encuentra paz y equilibrio con nuestras meditaciones diseñadas por expertos
                </p>
            </div>

            {/* Reproductor de Audio */}
            {selectedMeditation && (
                <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 sticky top-4 z-10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg text-gray-800 truncate">
                                {selectedMeditation.title}
                            </h3>
                            <p className="text-gray-600 text-sm truncate">
                                {selectedMeditation.instructor} • {selectedMeditation.duration} min
                            </p>
                        </div>

                        <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 flex-shrink-0"
                            aria-label={isPlaying ? "Pausar meditación" : "Reproducir meditación"}
                        >
                            {isPlaying ? (
                                <Pause className="w-6 h-6" />
                            ) : (
                                <Play className="w-6 h-6" />
                            )}
                        </button>
                    </div>

                    {/* Barra de progreso */}
                    <div className="mb-4">
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                                role="progressbar"
                                aria-valuenow={Math.round(progress)}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            />
                        </div>

                        <div className="flex justify-between text-sm text-gray-600 mt-1">
                            <span>{formatTime(currentTime)}</span>
                            <span>{selectedMeditation.duration}:00</span>
                        </div>
                    </div>

                    {/* Controles */}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <button
                            className="p-2 hover:bg-gray-100 rounded-full"
                            aria-label="Ajustar volumen"
                        >
                            <Volume2 className="w-5 h-5 text-gray-600" />
                        </button>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handleSeek(currentTime - 30)}
                                className="px-3 py-1 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                                disabled={currentTime <= 0}
                            >
                                -30s
                            </button>

                            <button
                                onClick={() => handleSeek(currentTime + 30)}
                                className="px-3 py-1 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                                disabled={currentTime >= totalDuration}
                            >
                                +30s
                            </button>
                        </div>

                        <button
                            onClick={() => {
                                setSelectedMeditation(null);
                                setIsPlaying(false);
                            }}
                            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}

            {/* Recomendaciones Personalizadas */}
            {wellnessScore !== null && recommendedMeditations.length > 0 && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">
                                Recomendado para ti
                            </h2>
                            <p className="text-gray-600">
                                Basado en tu wellness score ({wellnessScore}/100)
                            </p>
                        </div>

                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${wellnessScore >= 70 ? 'bg-green-100 text-green-800' :
                            wellnessScore >= 40 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                            }`}>
                            {wellnessScore >= 70 ? 'Estado excelente' :
                                wellnessScore >= 40 ? 'Estado estable' : 'Necesita atención'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {recommendedMeditations.slice(0, 3).map(meditation => {
                            const CategoryIcon = getCategoryIcon(meditation.category);

                            return (
                                <div
                                    key={meditation.id}
                                    className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100 hover:border-blue-200 transition-colors"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <CategoryIcon className="w-8 h-8 text-blue-600" />
                                        <span className="text-xs px-2 py-1 bg-white rounded-full font-medium">
                                            {meditation.duration} min
                                        </span>
                                    </div>

                                    <h3 className="font-bold text-gray-800 mb-2 line-clamp-2">
                                        {meditation.title}
                                    </h3>

                                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                        {meditation.description}
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <div className="text-xs text-gray-500 truncate max-w-[60%]">
                                            {meditation.instructor}
                                        </div>

                                        <button
                                            onClick={() => startMeditation(meditation)}
                                            className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors flex-shrink-0"
                                        >
                                            Comenzar
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Filtros y Búsqueda */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
                <div className="mb-6">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Buscar meditaciones..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                            aria-label="Buscar meditaciones"
                        />
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                            <Search className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Categorías */}
                <div className="mb-6">
                    <h3 className="font-semibold text-gray-800 mb-3">Categorías</h3>
                    <div className="flex flex-wrap gap-2">
                        {categories.map(category => {
                            const Icon = category.icon;

                            return (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-colors ${selectedCategory === category.id
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    aria-pressed={selectedCategory === category.id}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{category.label}</span>
                                    <span className="text-xs opacity-75">({category.count})</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Lista de Meditaciones */}
                <div>
                    <h3 className="font-semibold text-gray-800 mb-3">
                        {selectedCategory === 'all' ? 'Todas las meditaciones' :
                            `Meditaciones de ${categories.find(c => c.id === selectedCategory)?.label}`}
                        <span className="text-gray-500 font-normal ml-2">
                            ({filteredMeditations.length})
                        </span>
                    </h3>

                    {filteredMeditations.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            No se encontraron meditaciones con los filtros aplicados.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredMeditations.map(meditation => {
                                const CategoryIcon = getCategoryIcon(meditation.category);

                                return (
                                    <div
                                        key={meditation.id}
                                        className="flex flex-col sm:flex-row items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors gap-4"
                                    >
                                        <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <CategoryIcon className="w-8 h-8 text-blue-600" />
                                        </div>

                                        <div className="flex-1 min-w-0 w-full">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1 gap-2">
                                                <h4 className="font-bold text-gray-800 truncate text-sm sm:text-base">
                                                    {meditation.title}
                                                </h4>
                                                <div className="flex items-center space-x-3">
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        <Clock className="w-4 h-4 mr-1" />
                                                        {meditation.duration} min
                                                    </div>
                                                    <div className="flex items-center text-sm text-yellow-600">
                                                        <span className="mr-1">★</span>
                                                        {meditation.rating}
                                                    </div>
                                                </div>
                                            </div>

                                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                {meditation.description}
                                            </p>

                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                                <div className="flex flex-wrap gap-1">
                                                    {meditation.tags.slice(0, 3).map((tag, index) => (
                                                        <span
                                                            key={index}
                                                            className="px-2 py-1 bg-white text-xs rounded-full border"
                                                        >
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="text-xs text-gray-500">
                                                    {meditation.plays.toLocaleString()} reproducciones
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => startMeditation(meditation)}
                                            className="p-3 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors flex-shrink-0"
                                            aria-label={`Comenzar meditación: ${meditation.title}`}
                                        >
                                            <Play className="w-5 h-5" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Guía de Meditación */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl p-6 text-white">
                <h2 className="text-xl font-bold mb-4">¿Cómo meditar?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <div className="text-3xl font-bold mb-2">1</div>
                        <h3 className="font-semibold mb-2">Encuentra un lugar tranquilo</h3>
                        <p className="text-sm opacity-90">
                            Busca un espacio sin distracciones donde puedas estar cómodo.
                        </p>
                    </div>

                    <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <div className="text-3xl font-bold mb-2">2</div>
                        <h3 className="font-semibold mb-2">Siéntate cómodamente</h3>
                        <p className="text-sm opacity-90">
                            Puedes sentarte en una silla o en el suelo con la espalda recta.
                        </p>
                    </div>

                    <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
                        <div className="text-3xl font-bold mb-2">3</div>
                        <h3 className="font-semibold mb-2">Sigue la guía</h3>
                        <p className="text-sm opacity-90">
                            Deja que la voz te guíe y simplemente observa tus pensamientos.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MeditationsPage;