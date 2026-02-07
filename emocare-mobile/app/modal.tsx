import React, { useState, useEffect } from 'react'; // FIX: Faltaba importar React y Hooks
import { View, Text, StyleSheet } from 'react-native';
import { io, Socket } from 'socket.io-client'; // FIX: Faltaba importar io

export default function NeuralStatusModal() {
  const [status, setStatus] = useState<string>('initializing');

  useEffect(() => {
    // IMPORTANTE: Usa tu IP local (ej. 192.168.x.x) para pruebas en dispositivo real
    const socket: Socket = io('http://192.168.20.25:3000');

    socket.on('core-update', (data: any) => {
      if (data?.status) setStatus(data.status);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Nivel de Enlace:</Text>
      <Text style={[styles.status, { color: status === 'stable' ? '#00f0ff' : '#ff0055' }]}>
        {status.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050508', justifyContent: 'center', alignItems: 'center' },
  label: { color: '#666', fontSize: 12, letterSpacing: 2 },
  status: { fontSize: 32, fontWeight: 'bold', textShadowColor: 'rgba(0, 240, 255, 0.5)', textShadowRadius: 10 }
});