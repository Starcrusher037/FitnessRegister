import { HttpResponse, http } from 'msw';
import { graphql } from 'msw/graphql';
import { getWorkoutsDb, setWorkoutsDb } from './data.js';

const graphqlApi = graphql.link('/graphql');

function toSummary(workout) {
  return {
    id: workout.id,
    title: workout.title,
    duration: workout.duration,
    category: workout.category,
    level: workout.level,
    completed: workout.completed,
    completedSessions: workout.completedSessions,
  };
}

function toDetails(workout) {
  return {
    id: workout.id,
    title: workout.title,
    category: workout.category,
    duration: workout.duration,
    description: workout.description,
    caloriesBurned: workout.caloriesBurned,
    targetMuscles: workout.targetMuscles,
    coachTip: workout.coachTip,
    exercises: workout.exercises,
  };
}

export const handlers = [
  // REST API: Listar entrenamientos disponibles
  http.get('/api/workouts', ({ request }) => {
    const url = new URL(request.url);
    const category = url.searchParams.get('category');
    const search = url.searchParams.get('search')?.trim().toLowerCase();

    let workouts = getWorkoutsDb();

    if (category && category !== 'Todos') {
      workouts = workouts.filter((w) => w.category === category);
    }

    if (search) {
      workouts = workouts.filter((w) => w.title.toLowerCase().includes(search));
    }

    return HttpResponse.json({
      workouts: workouts.map(toSummary),
    });
  }),

  // REST API: Registrar nuevo plan de entrenamiento
  http.post('/api/workouts', async ({ request }) => {
    const body = await request.json();

    if (!body?.title?.trim() || !body?.duration || Number(body.duration) <= 0 || !body?.category) {
      return HttpResponse.json(
        { message: 'Datos inválidos para registrar el entrenamiento.' },
        { status: 400 },
      );
    }

    const db = getWorkoutsDb();
    const newId = `w-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const normalizedExercises = (body.exercises || []).map((ex, index) => ({
      id: `ex-${Date.now()}-${index}`,
      name: ex.name.trim(),
      sets: Number(ex.sets) || 3,
      reps: String(ex.reps || '10 reps').trim(),
      restSeconds: Number(ex.restSeconds) || 60,
      completed: false,
    }));

    const newWorkout = {
      id: newId,
      title: body.title.trim(),
      duration: Number(body.duration),
      category: body.category,
      level: body.level || 'Intermedio',
      completed: false,
      completedSessions: 0,
      description:
        body.description?.trim() ||
        `Plan personalizado de ${body.category.toLowerCase()} creado por el usuario.`,
      caloriesBurned: Number(body.caloriesBurned) || Math.round(Number(body.duration) * 8),
      targetMuscles:
        Array.isArray(body.targetMuscles) && body.targetMuscles.length > 0
          ? body.targetMuscles
          : [body.category],
      coachTip:
        body.coachTip?.trim() ||
        'Mantén una hidratación constante y prioriza la técnica sobre la velocidad.',
      exercises: normalizedExercises,
    };

    setWorkoutsDb([newWorkout, ...db]);

    return HttpResponse.json({ workout: toSummary(newWorkout) }, { status: 201 });
  }),

  // REST API: Actualizar estado de seguimiento de entrenamiento
  http.patch('/api/workouts/:id', async ({ params, request }) => {
    const { id } = params;
    const body = await request.json();
    const db = getWorkoutsDb();
    const target = db.find((w) => w.id === id);

    if (!target) {
      return HttpResponse.json({ message: 'Entrenamiento no encontrado.' }, { status: 404 });
    }

    const nextCompleted = typeof body.completed === 'boolean' ? body.completed : !target.completed;
    const updatedWorkout = {
      ...target,
      completed: nextCompleted,
      completedSessions:
        nextCompleted && !target.completed
          ? target.completedSessions + 1
          : target.completedSessions,
    };

    setWorkoutsDb(db.map((w) => (w.id === id ? updatedWorkout : w)));

    return HttpResponse.json({ workout: toSummary(updatedWorkout) });
  }),

  // REST API: Eliminar plan de entrenamiento
  http.delete('/api/workouts/:id', ({ params }) => {
    const { id } = params;
    const db = getWorkoutsDb();
    const exists = db.some((w) => w.id === id);

    if (!exists) {
      return HttpResponse.json({ message: 'Entrenamiento no encontrado.' }, { status: 404 });
    }

    setWorkoutsDb(db.filter((w) => w.id !== id));
    return HttpResponse.json({ deletedId: id });
  }),

  // GraphQL API: Obtener detalles adicionales de un entrenamiento
  graphqlApi.query('GetWorkoutDetails', ({ variables }) => {
    const db = getWorkoutsDb();
    const workout = db.find((w) => w.id === variables?.id);

    if (!workout) {
      return HttpResponse.json({
        errors: [{ message: 'No se encontraron los detalles del entrenamiento solicitado.' }],
      });
    }

    return HttpResponse.json({
      data: {
        workoutDetails: toDetails(workout),
      },
    });
  }),

  // GraphQL API: Marcar o desmarcar ejercicio completado dentro del detalle
  graphqlApi.mutation('ToggleExerciseCompletion', ({ variables }) => {
    const { workoutId, exerciseId } = variables || {};
    const db = getWorkoutsDb();
    const workout = db.find((w) => w.id === workoutId);

    if (!workout) {
      return HttpResponse.json({
        errors: [{ message: 'Entrenamiento no encontrado para actualizar el ejercicio.' }],
      });
    }

    const updatedExercises = workout.exercises.map((ex) =>
      ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex,
    );
    const updatedWorkout = {
      ...workout,
      exercises: updatedExercises,
    };

    setWorkoutsDb(db.map((w) => (w.id === workoutId ? updatedWorkout : w)));

    return HttpResponse.json({
      data: {
        workoutDetails: toDetails(updatedWorkout),
      },
    });
  }),
];
