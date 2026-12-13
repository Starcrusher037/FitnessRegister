import { HttpResponse, http } from 'msw';
import { graphql } from 'msw/graphql';
import { server } from '../mocks/server.js';

const graphqlApi = graphql.link('/graphql');
import {
  createWorkout,
  deleteWorkout,
  fetchWorkoutDetails,
  fetchWorkouts,
  toggleExerciseCompletion,
  toggleWorkoutCompletion,
} from './workoutApi.js';

describe('workoutApi service', () => {
  it('maneja errores REST al crear, actualizar y eliminar entrenamientos', async () => {
    await expect(
      createWorkout({ title: '', duration: 0, category: 'Cardio' }),
    ).rejects.toThrow('Datos inválidos para registrar el entrenamiento.');

    await expect(toggleWorkoutCompletion('no-existe', true)).rejects.toThrow(
      'Entrenamiento no encontrado.',
    );

    await expect(deleteWorkout('no-existe')).rejects.toThrow('Entrenamiento no encontrado.');
  });

  it('maneja errores GraphQL cuando el entrenamiento no existe', async () => {
    await expect(fetchWorkoutDetails('no-existe')).rejects.toThrow(
      'No se encontraron los detalles del entrenamiento solicitado.',
    );

    await expect(toggleExerciseCompletion('no-existe', 'ex-1')).rejects.toThrow(
      'Entrenamiento no encontrado para actualizar el ejercicio.',
    );
  });

  it('permite filtrar entrenamientos mediante parámetros REST', async () => {
    const cardioWorkouts = await fetchWorkouts({ category: 'Cardio', search: 'HIIT' });
    expect(cardioWorkouts).toHaveLength(1);
    expect(cardioWorkouts[0].title).toBe('Cardio Intervalos HIIT');
  });

  it('usa mensaje genérico si el servidor devuelve error sin mensaje', async () => {
    server.use(
      http.get('/api/workouts', () => HttpResponse.json({}, { status: 503 })),
      graphqlApi.query('GetWorkoutDetails', () =>
        HttpResponse.json({ errors: [{ message: 'Error GraphQL personalizado' }] }),
      ),
    );

    await expect(fetchWorkouts()).rejects.toThrow('Error en la comunicación con el servidor.');
    await expect(fetchWorkoutDetails('w-1')).rejects.toThrow('Error GraphQL personalizado');
  });
});
