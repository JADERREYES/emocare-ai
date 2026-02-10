import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Chip,
  Card,
  CardContent,
  CardActions,
  Grid,
  LinearProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  PlayArrow,
  Pause,
  Timer,
  Spa,
  SelfImprovement,
  Favorite,
  VolumeUp,
  CheckCircle
} from '@mui/icons-material';
import { apiService } from '../services/api';

const exerciseTypes = {
  'respiración': { icon: <Spa />, color: '#4CAF50' },
  'mindfulness': { icon: <SelfImprovement />, color: '#2196F3' },
  'meditación': { icon: <Favorite />, color: '#9C27B0' },
  'relajación': { icon: <Spa />, color: '#FF9800' }
};

export default function ExercisesComponent({ userGender }) {
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    loadExercises();
  }, [userGender]);

  const loadExercises = async () => {
    setLoading(true);
    try {
      const response = await apiService.getExercises({
        gender: userGender || 'all',
        limit: 6
      });
      if (response.success) {
        setExercises(response.exercises);
      }
    } catch (error) {
      console.error('Error cargando ejercicios:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExerciseSelect = (exercise) => {
    setSelectedExercise(exercise);
    setOpenDialog(true);
    setProgress(0);
    setPlaying(false);
  };

  const handlePlayPause = () => {
    setPlaying(!playing);
    
    if (!playing) {
      // Simular progreso
      const interval = setInterval(() => {
        setProgress((oldProgress) => {
          if (oldProgress >= 100) {
            clearInterval(interval);
            setPlaying(false);
            return 100;
          }
          return oldProgress + (100 / (selectedExercise.duration * 60 / 100));
        });
      }, 100);
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setPlaying(false);
    setProgress(0);
  };

  const getFilteredExercises = (type) => {
    return exercises.filter(ex => ex.type === type);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Encabezado */}
      <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom>
          🧘 Ejercicios de Bienestar
        </Typography>
        <Typography variant="body1" color="textSecondary" paragraph>
          Selecciona un ejercicio para mejorar tu bienestar emocional
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          {Object.keys(exerciseTypes).map((type) => (
            <Chip
              key={type}
              icon={exerciseTypes[type].icon}
              label={type.charAt(0).toUpperCase() + type.slice(1)}
              sx={{ 
                background: `${exerciseTypes[type].color}20`,
                color: exerciseTypes[type].color,
                fontWeight: 'bold'
              }}
            />
          ))}
        </Box>
      </Paper>

      {/* Ejercicios por categoría */}
      {Object.keys(exerciseTypes).map((type) => {
        const typeExercises = getFilteredExercises(type);
        if (typeExercises.length === 0) return null;

        return (
          <Box key={type} sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ 
              display: 'flex', 
              alignItems: 'center',
              gap: 1,
              color: exerciseTypes[type].color
            }}>
              {exerciseTypes[type].icon}
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Typography>
            
            <Grid container spacing={2}>
              {typeExercises.map((exercise) => (
                <Grid item xs={12} sm={6} md={4} key={exercise._id}>
                  <Card sx={{ 
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6
                    }
                  }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        {exerciseTypes[exercise.type]?.icon}
                        <Typography variant="h6">
                          {exercise.title}
                        </Typography>
                      </Box>
                      
                      <Typography variant="body2" color="textSecondary" paragraph>
                        {exercise.description}
                      </Typography>
                      
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                        <Chip 
                          size="small" 
                          icon={<Timer />}
                          label={`${exercise.duration} min`}
                        />
                        <Chip 
                          size="small" 
                          label={exercise.difficulty}
                          color={exercise.difficulty === 'principiante' ? 'success' : 
                                 exercise.difficulty === 'intermedio' ? 'warning' : 'error'}
                        />
                      </Box>
                    </CardContent>
                    
                    <CardActions>
                      <Button 
                        fullWidth 
                        variant="contained"
                        onClick={() => handleExerciseSelect(exercise)}
                        startIcon={<PlayArrow />}
                        sx={{
                          background: exerciseTypes[type].color,
                          '&:hover': {
                            background: exerciseTypes[type].color,
                            opacity: 0.9
                          }
                        }}
                      >
                        Iniciar Ejercicio
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        );
      })}

      {/* Diálogo de ejercicio */}
      {selectedExercise && (
        <Dialog 
          open={openDialog} 
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {exerciseTypes[selectedExercise.type]?.icon}
              {selectedExercise.title}
            </Box>
          </DialogTitle>
          
          <DialogContent>
            <Typography variant="body1" paragraph>
              {selectedExercise.description}
            </Typography>
            
            {/* Reproductor */}
            <Paper sx={{ p: 2, mt: 2, background: '#f5f5f5' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <IconButton 
                  onClick={handlePlayPause}
                  sx={{ 
                    background: exerciseTypes[selectedExercise.type]?.color,
                    color: 'white',
                    '&:hover': {
                      background: exerciseTypes[selectedExercise.type]?.color,
                      opacity: 0.9
                    }
                  }}
                >
                  {playing ? <Pause /> : <PlayArrow />}
                </IconButton>
                
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body2">
                    {playing ? 'Reproduciendo...' : 'Presiona play para comenzar'}
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={progress}
                    sx={{ 
                      height: 8,
                      borderRadius: 4,
                      mt: 1,
                      '& .MuiLinearProgress-bar': {
                        background: exerciseTypes[selectedExercise.type]?.color
                      }
                    }}
                  />
                </Box>
                
                <Typography variant="body2">
                  {Math.round(progress)}% completado
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <VolumeUp />
                <Typography variant="caption">
                  Recomendado usar audífonos para mejor experiencia
                </Typography>
              </Box>
            </Paper>
            
            {/* Instrucciones */}
            {selectedExercise.instructions && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Instrucciones:
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {selectedExercise.instructions}
                </Typography>
              </Box>
            )}
          </DialogContent>
          
          <DialogActions>
            <Button onClick={handleCloseDialog}>
              Cerrar
            </Button>
            <Button 
              variant="contained"
              onClick={handlePlayPause}
              startIcon={playing ? <Pause /> : <PlayArrow />}
            >
              {playing ? 'Pausar' : 'Continuar'}
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {exercises.length === 0 && !loading && (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="textSecondary">
            No hay ejercicios disponibles en este momento
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Pronto agregaremos más ejercicios para ti
          </Typography>
        </Paper>
      )}
    </Box>
  );
}
