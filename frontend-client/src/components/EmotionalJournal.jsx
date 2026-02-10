import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Mood,
  SentimentSatisfied,
  SentimentDissatisfied,
  TagFaces,
  CalendarToday,
  AccessTime
} from '@mui/icons-material';
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { apiService } from '../services/api';

const emotionOptions = [
  { value: 'muy_feliz', label: 'Muy Feliz', icon: <Mood />, color: '#4CAF50' },
  { value: 'feliz', label: 'Feliz', icon: <SentimentSatisfied />, color: '#8BC34A' },
  { value: 'neutral', label: 'Neutral', icon: <SentimentSatisfied />, color: '#FFC107' },
  { value: 'triste', label: 'Triste', icon: <SentimentDissatisfied />, color: '#2196F3' },
  { value: 'muy_triste', label: 'Muy Triste', icon: <SentimentDissatisfied />, color: '#3F51B5' },
  { value: 'ansioso', label: 'Ansioso', icon: <TagFaces />, color: '#9C27B0' },
  { value: 'estresado', label: 'Estresado', icon: <TagFaces />, color: '#F44336' },
  { value: 'enojado', label: 'Enojado', icon: <SentimentDissatisfied />, color: '#D32F2F' }
];

export default function EmotionalJournal() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    emotion: 'neutral',
    intensity: 5,
    note: '',
    tags: []
  });
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    loadJournalEntries();
  }, []);

  const loadJournalEntries = async () => {
    setLoading(true);
    try {
      const today = new Date();
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      
      const response = await apiService.getEmotionalJournal(
        weekAgo.toISOString(),
        today.toISOString()
      );
      
      if (response.success) {
        setEntries(response.entries);
      }
    } catch (error) {
      console.error('Error cargando diario:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (entry = null) => {
    if (entry) {
      setEditingEntry(entry);
      setFormData({
        date: format(new Date(entry.date), 'yyyy-MM-dd'),
        emotion: entry.emotion,
        intensity: entry.intensity || 5,
        note: entry.note || '',
        tags: entry.tags || []
      });
    } else {
      setEditingEntry(null);
      setFormData({
        date: format(new Date(), 'yyyy-MM-dd'),
        emotion: 'neutral',
        intensity: 5,
        note: '',
        tags: []
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingEntry(null);
  };

  const handleSubmit = async () => {
    try {
      const entryData = {
        ...formData,
        date: new Date(formData.date).toISOString()
      };

      if (editingEntry) {
        // Actualizar entrada
        const response = await apiService.addJournalEntry({
          ...entryData,
          _id: editingEntry._id
        });
        if (response.success) {
          setEntries(entries.map(entry => 
            entry._id === editingEntry._id ? response.entry : entry
          ));
        }
      } else {
        // Nueva entrada
        const response = await apiService.addJournalEntry(entryData);
        if (response.success) {
          setEntries([response.entry, ...entries]);
        }
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error guardando entrada:', error);
    }
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim()]
      });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const getEmotionColor = (emotion) => {
    const found = emotionOptions.find(e => e.value === emotion);
    return found ? found.color : '#9E9E9E';
  };

  const getEmotionIcon = (emotion) => {
    const found = emotionOptions.find(e => e.value === emotion);
    return found ? found.icon : <SentimentSatisfied />;
  };

  const getEmotionLabel = (emotion) => {
    const found = emotionOptions.find(e => e.value === emotion);
    return found ? found.label : 'Desconocido';
  };

  // Obtener días de la semana actual
  const weekDays = eachDayOfInterval({
    start: startOfWeek(new Date()),
    end: endOfWeek(new Date())
  });

  // Agrupar entradas por día
  const entriesByDay = weekDays.map(day => {
    const dayEntries = entries.filter(entry => 
      format(new Date(entry.date), 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
    );
    return {
      date: day,
      entries: dayEntries
    };
  });

  return (
    <Box>
      {/* Encabezado */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5">
            📓 Mi Diario Emocional
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            sx={{
              background: 'linear-gradient(90deg, #667eea, #764ba2)',
              '&:hover': {
                background: 'linear-gradient(90deg, #5a6fd8, #6a4390)'
              }
            }}
          >
            Nueva Entrada
          </Button>
        </Box>
        
        <Typography variant="body1" color="textSecondary">
          Registra tus emociones diarias y lleva un seguimiento de tu bienestar
        </Typography>
      </Paper>

      {/* Vista semanal */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarToday />
          Esta Semana
        </Typography>
        
        <Grid container spacing={2}>
          {entriesByDay.map((dayInfo) => (
            <Grid item xs={12} sm={6} md={12/7} key={dayInfo.date}>
              <Card sx={{ 
                height: '100%',
                textAlign: 'center',
                background: dayInfo.entries.length > 0 ? `${getEmotionColor(dayInfo.entries[0].emotion)}10` : '#f5f5f5',
                border: dayInfo.entries.length > 0 ? `2px solid ${getEmotionColor(dayInfo.entries[0].emotion)}40` : '2px solid transparent'
              }}>
                <CardContent>
                  <Typography variant="caption" color="textSecondary">
                    {format(dayInfo.date, 'EEE', { locale: es })}
                  </Typography>
                  <Typography variant="h6">
                    {format(dayInfo.date, 'd')}
                  </Typography>
                  
                  {dayInfo.entries.length > 0 ? (
                    <Box sx={{ mt: 1 }}>
                      <Box sx={{ fontSize: 30, color: getEmotionColor(dayInfo.entries[0].emotion) }}>
                        {getEmotionIcon(dayInfo.entries[0].emotion)}
                      </Box>
                      <Typography variant="caption" display="block">
                        {getEmotionLabel(dayInfo.entries[0].emotion)}
                      </Typography>
                      <Typography variant="caption" display="block" color="textSecondary">
                        {dayInfo.entries.length} {dayInfo.entries.length === 1 ? 'entrada' : 'entradas'}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
                      Sin registro
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Paper>

      {/* Entradas recientes */}
      <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
        Entradas Recientes
      </Typography>
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : entries.length > 0 ? (
        <Grid container spacing={2}>
          {entries.map((entry) => {
            const emotionColor = getEmotionColor(entry.emotion);
            return (
              <Grid item xs={12} key={entry._id}>
                <Card sx={{ 
                  borderLeft: `4px solid ${emotionColor}`,
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateX(4px)'
                  }
                }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box sx={{ color: emotionColor }}>
                            {getEmotionIcon(entry.emotion)}
                          </Box>
                          {getEmotionLabel(entry.emotion)}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                          <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <CalendarToday fontSize="small" />
                            {format(new Date(entry.date), 'PPP', { locale: es })}
                          </Typography>
                          
                          <Typography variant="body2" color="textSecondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <AccessTime fontSize="small" />
                            {format(new Date(entry.date), 'HH:mm')}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Box>
                        <IconButton 
                          size="small" 
                          onClick={() => handleOpenDialog(entry)}
                          sx={{ mr: 1 }}
                        >
                          <Edit />
                        </IconButton>
                      </Box>
                    </Box>
                    
                    {entry.note && (
                      <Typography variant="body1" paragraph sx={{ mt: 2 }}>
                        {entry.note}
                      </Typography>
                    )}
                    
                    {entry.intensity && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="textSecondary" gutterBottom>
                          Intensidad:
                        </Typography>
                        <Rating 
                          value={entry.intensity} 
                          max={10}
                          readOnly
                          sx={{ '& .MuiRating-iconFilled': { color: emotionColor } }}
                        />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          {entry.intensity}/10
                        </Typography>
                      </Box>
                    )}
                    
                    {entry.tags && entry.tags.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {entry.tags.map((tag) => (
                          <Chip 
                            key={tag}
                            label={tag}
                            size="small"
                            sx={{ 
                              background: `${emotionColor}20`,
                              color: emotionColor
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">
            Aún no tienes entradas en tu diario
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            ¡Comienza registrando cómo te sientes hoy!
          </Typography>
          <Button 
            variant="contained" 
            startIcon={<Add />}
            onClick={() => handleOpenDialog()}
            sx={{ mt: 2 }}
          >
            Crear mi primera entrada
          </Button>
        </Paper>
      )}

      {/* Diálogo para nueva/editar entrada */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {editingEntry ? 'Editar Entrada' : 'Nueva Entrada en el Diario'}
        </DialogTitle>
        
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type="date"
                label="Fecha"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                ¿Cómo te sientes?
              </Typography>
              <Grid container spacing={1}>
                {emotionOptions.map((emotion) => (
                  <Grid item xs={6} sm={3} key={emotion.value}>
                    <Button
                      fullWidth
                      variant={formData.emotion === emotion.value ? "contained" : "outlined"}
                      onClick={() => setFormData({ ...formData, emotion: emotion.value })}
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        py: 2,
                        background: formData.emotion === emotion.value ? emotion.color : 'transparent',
                        borderColor: emotion.color,
                        color: formData.emotion === emotion.value ? 'white' : emotion.color,
                        '&:hover': {
                          background: formData.emotion === emotion.value ? emotion.color : `${emotion.color}10`,
                          borderColor: emotion.color
                        }
                      }}
                    >
                      <Box sx={{ fontSize: 30 }}>
                        {emotion.icon}
                      </Box>
                      <Typography variant="caption">
                        {emotion.label}
                      </Typography>
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Intensidad: {formData.intensity}/10
              </Typography>
              <Rating 
                value={formData.intensity}
                max={10}
                onChange={(e, newValue) => setFormData({ ...formData, intensity: newValue })}
                sx={{ 
                  fontSize: '2rem',
                  '& .MuiRating-iconFilled': { 
                    color: getEmotionColor(formData.emotion) 
                  }
                }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Notas o reflexiones"
                placeholder="¿Qué pasó hoy? ¿Cómo te afectó? ¿Qué aprendiste?..."
                value={formData.note}
                onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Etiquetas
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                {formData.tags.map((tag) => (
                  <Chip 
                    key={tag}
                    label={tag}
                    onDelete={() => handleRemoveTag(tag)}
                    sx={{ 
                      background: `${getEmotionColor(formData.emotion)}20`,
                      color: getEmotionColor(formData.emotion)
                    }}
                  />
                ))}
              </Box>
              
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  size="small"
                  placeholder="Nueva etiqueta..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button 
                  variant="outlined" 
                  onClick={handleAddTag}
                  disabled={!newTag.trim()}
                >
                  Agregar
                </Button>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancelar
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit}
            sx={{
              background: getEmotionColor(formData.emotion),
              '&:hover': {
                background: getEmotionColor(formData.emotion),
                opacity: 0.9
              }
            }}
          >
            {editingEntry ? 'Actualizar' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
