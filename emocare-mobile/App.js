// emocare-mobile/App.js
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/contexts/AuthContext';
import { WellnessProvider } from './src/contexts/WellnessContext';
import { WebSocketProvider } from './src/contexts/WebSocketContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Pantallas
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ChatScreen from './src/screens/ChatScreen';
import MeditationsScreen from './src/screens/MeditationsScreen';
import JournalScreen from './src/screens/JournalScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import MeditationPlayerScreen from './src/screens/MeditationPlayerScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Navigator principal autenticado
function MainTabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;

                    switch (route.name) {
                        case 'Inicio':
                            iconName = focused ? 'home' : 'home-outline';
                            break;
                        case 'Chat':
                            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
                            break;
                        case 'Meditaciones':
                            iconName = focused ? 'leaf' : 'leaf-outline';
                            break;
                        case 'Diario':
                            iconName = focused ? 'journal' : 'journal-outline';
                            break;
                        case 'Perfil':
                            iconName = focused ? 'person' : 'person-outline';
                            break;
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#4F46E5',
                tabBarInactiveTintColor: 'gray',
                tabBarStyle: {
                    backgroundColor: 'white',
                    borderTopWidth: 1,
                    borderTopColor: '#E5E7EB',
                    height: 60,
                    paddingBottom: 10,
                    paddingTop: 10,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '500',
                },
                headerShown: false,
            })}
        >
            <Tab.Screen name="Inicio" component={HomeScreen} />
            <Tab.Screen name="Chat" component={ChatScreen} />
            <Tab.Screen name="Meditaciones" component={MeditationsScreen} />
            <Tab.Screen name="Diario" component={JournalScreen} />
            <Tab.Screen name="Perfil" component={ProfileScreen} />
        </Tab.Navigator>
    );
}

// Stack navigator para manejar modales
function RootStack() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="MainTabs"
                component={MainTabNavigator}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="MeditationPlayer"
                component={MeditationPlayerScreen}
                options={{
                    presentation: 'modal',
                    headerShown: false,
                }}
            />
        </Stack.Navigator>
    );
}

export default function App() {
    const [isLoading, setIsLoading] = useState(true);
    const [userToken, setUserToken] = useState(null);

    // Verificar autenticación persistente
    useEffect(() => {
        const bootstrapAsync = async () => {
            try {
                const token = await AsyncStorage.getItem('userToken');
                setUserToken(token);
            } catch (e) {
                console.error('Error loading token:', e);
            } finally {
                setIsLoading(false);
            }
        };

        bootstrapAsync();
    }, []);

    if (isLoading) {
        return (
            <SafeAreaProvider>
                <StatusBar style="auto" />
                {/* Splash screen podría ir aquí */}
            </SafeAreaProvider>
        );
    }

    return (
        <SafeAreaProvider>
            <AuthProvider>
                <WellnessProvider>
                    <WebSocketProvider>
                        <NavigationContainer>
                            <StatusBar style="auto" />
                            {userToken ? <RootStack /> : <LoginScreen />}
                        </NavigationContainer>
                    </WebSocketProvider>
                </WellnessProvider>
            </AuthProvider>
        </SafeAreaProvider>
    );
}