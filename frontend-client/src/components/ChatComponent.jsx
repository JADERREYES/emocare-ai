import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  Typography,
  Avatar,
  CircularProgress,
  Chip,
  Badge
} from '@mui/material';
import {
  Send,
  Psychology,
  Mood,
  SentimentSatisfied,
  SentimentDissatisfied,
  TagFaces
} from '@mui/icons-material';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const emotionIcons = {
  feliz: <Mood sx={{ color: '#4CAF50' }} />,
  neutral: <SentimentSatisfied sx={{ color: '#FFC107' }} />,
  triste: <SentimentDissatisfied sx={{ color: '#2196F3' }} />,
  ansioso: <TagFaces sx={{ color: '#9C27B0' }} />,
  enojado: <SentimentDissatisfied sx={{ color: '#F44336' }} />
};

export default function ChatComponent({ messages, onSendMessage, loading, userColor }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = () => {
    if (input.trim() && !loading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date) => {
    return format(new Date(date), 'HH:mm', { locale: es });
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Encabezado */}
      <Paper elevation={0} sx={{ 
        p: 2, 
        borderBottom: 1, 
        borderColor: 'divider',
        background: `linear-gradient(90deg, ${userColor?.secondary}20, transparent)`
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Psychology sx={{ color: userColor?.primary }} />
          <Typography variant="h6">
            EmoCare AI - Tu compañero emocional
          </Typography>
        </Box>
        <Typography variant="body2" color="textSecondary">
          Estoy aquí para escucharte y apoyarte
        </Typography>
      </Paper>

      {/* Área de mensajes */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: 2,
        '&::-webkit-scrollbar': {
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: '#f1f1f1',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: userColor?.primary,
          borderRadius: '4px',
        },
      }}>
        {messages.length === 0 ? (
          <Box sx={{ 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            textAlign: 'center',
            color: 'text.secondary'
          }}>
            <Psychology sx={{ fontSize: 60, color: userColor?.primary, mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              ¡Hola! Soy EmoCare AI
            </Typography>
            <Typography variant="body1" paragraph>
              Puedes contarme cómo te sientes, pedir consejos o realizar ejercicios de relajación.
            </Typography>
          </Box>
        ) : (
          messages.map((message, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                mb: 2
              }}
            >
              <Box
                sx={{
                  maxWidth: '70%',
                  p: 2,
                  borderRadius: 2,
                  background: message.sender === 'user' ? userColor?.primary : '#f5f5f5',
                  color: message.sender === 'user' ? 'white' : 'text.primary',
                  position: 'relative'
                }}
              >
                {message.sender === 'ai' && (
                  <Box sx={{ 
                    position: 'absolute',
                    top: -10,
                    left: -10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5
                  }}>
                    <Psychology sx={{ fontSize: 20, color: userColor?.primary }} />
                    {message.emotion && emotionIcons[message.emotion]}
                  </Box>
                )}
                
                <Typography variant="body1">{message.text}</Typography>
                
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mt: 1 
                }}>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>
                    {formatTime(message.timestamp)}
                  </Typography>
                  {message.emotion && (
                    <Chip 
                      size="small" 
                      label={message.emotion}
                      sx={{ 
                        ml: 1,
                        textTransform: 'capitalize',
                        fontSize: '0.7rem'
                      }}
                    />
                  )}
                </Box>
              </Box>
            </Box>
          ))
        )}
        <div ref={messagesEndRef} />
        
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Box sx={{ 
              p: 2, 
              borderRadius: 2, 
              background: '#f5f5f5',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <CircularProgress size={20} />
              <Typography variant="body2">Escribiendo...</Typography>
            </Box>
          </Box>
        )}
      </Box>

      {/* Input */}
      <Paper elevation={0} sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            placeholder="¿Cómo te sientes hoy?..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            multiline
            maxRows={4}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                background: '#fff',
                '&:hover fieldset': {
                  borderColor: userColor?.primary,
                },
              },
            }}
          />
          <IconButton
            onClick={handleSend}
            disabled={!input.trim() || loading}
            sx={{
              background: userColor?.primary,
              color: 'white',
              '&:hover': {
                background: userColor?.primary,
                opacity: 0.9
              },
              '&:disabled': {
                background: '#ccc'
              }
            }}
          >
            <Send />
          </IconButton>
        </Box>
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
          Presiona Enter para enviar • Shift+Enter para nueva línea
        </Typography>
      </Paper>
    </Box>
  );
}
