import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { io, Socket } from 'socket.io-client';

export default function App() {
    const [status, setStatus] = useState('estable');

    useEffect(() => {
        const socket: Socket = io('http://192.168.20.25:4000');

        socket.on('core-update', (data) => {
            if (data?.status) {
                setStatus(data.status);
            }
        });

        // Corrección: La función de limpieza debe devolver void
        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <View style={styles.container}>
            <View style={[styles.core, { shadowColor: status === 'stable' ? '#00ffd5' : '#ff4d4d' }]}>
                <Text style={styles.title}>EMOCARE</Text>
                <Text style={styles.status}>NÚCLEO {status.toUpperCase()}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#020617', justifyContent: 'center', alignItems: 'center' },
    core: {
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: '#00ffd5', justifyContent: 'center', alignItems: 'center',
        elevation: 10, shadowOpacity: 0.8, shadowRadius: 20
    },
    title: { fontSize: 22, fontWeight: 'bold', color: '#000' },
    status: { marginTop: 8, fontSize: 16, color: '#000' },
});