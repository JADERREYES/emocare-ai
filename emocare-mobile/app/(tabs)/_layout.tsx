import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // Usaremos Ionicons directamente

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#00f0ff', // Color Cyan EmoCare
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#050508',
          borderTopColor: '#1a1a2e',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Bienestar',
          tabBarIcon: ({ color }) => <Ionicons name="heart" size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explorar',
          tabBarIcon: ({ color }) => <Ionicons name="compass" size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}