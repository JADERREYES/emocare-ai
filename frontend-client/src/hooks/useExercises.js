import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export const useExercises = (gender = 'all') => {
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadExercises = async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await apiService.getExercises({
        gender,
        ...filters
      });
      
      if (response.success) {
        setExercises(response.exercises);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getExerciseById = async (id) => {
    try {
      const response = await apiService.getExerciseById(id);
      if (response.success) {
        return response.exercise;
      }
      return null;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  const filterExercises = (type) => {
    return exercises.filter(exercise => exercise.type === type);
  };

  useEffect(() => {
    loadExercises();
  }, [gender]);

  return {
    exercises,
    loading,
    error,
    loadExercises,
    getExerciseById,
    filterExercises
  };
};
