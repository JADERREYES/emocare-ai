import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { io } from 'socket.io-client';

export default function App() {
  const [status, setStatus] = useState('stable');

  useEffect(() => {
    const socket = io('http://192.168.20.25:4000');

    socket.on('core-update', (data) => {
      if (data?.status) {
        setStatus(data.status);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.core}>
        <Text style={styles.title}>EMOCARE</Text>
        <Text style={styles.status}>
          NÚCLEO {status.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    justifyContent: 'center',
    alignItems: 'center',
  },
  core: {
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#00ffd5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00ffd5',
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  status: {
    marginTop: 8,
    fontSize: 16,
  },
});
