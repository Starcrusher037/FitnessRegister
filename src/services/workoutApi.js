const GET_WORKOUT_DETAILS_QUERY = `
  query GetWorkoutDetails($id: ID!) {
    workoutDetails(id: $id) {
      id
      title
      category
      duration
      description
      caloriesBurned
      targetMuscles
      coachTip
      exercises {
        id
        name
        sets
        reps
        restSeconds
        completed
      }
    }
  }
`;

const TOGGLE_EXERCISE_MUTATION = `
  mutation ToggleExerciseCompletion($workoutId: ID!, $exerciseId: ID!) {
    workoutDetails: toggleExerciseCompletion(workoutId: $workoutId, exerciseId: $exerciseId) {
      id
      title
      category
      duration
      description
      caloriesBurned
      targetMuscles
      coachTip
      exercises {
        id
        name
        sets
        reps
        restSeconds
        completed
      }
    }
  }
`;

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload?.message || 'Error en la comunicación con el servidor.');
  }

  return payload;
}

async function requestGraphQL(query, variables) {
  const payload = await requestJson('/graphql', {
    method: 'POST',
    body: JSON.stringify({ query, variables }),
  });

  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message);
  }

  return payload.data;
}

export async function fetchWorkouts({ category = 'Todos', search = '' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'Todos') {
    params.set('category', category);
  }
  if (search.trim()) {
    params.set('search', search.trim());
  }

  const queryString = params.toString();
  const url = queryString ? `/api/workouts?${queryString}` : '/api/workouts';
  const data = await requestJson(url);
  return data.workouts;
}

export async function createWorkout(workoutInput) {
  const data = await requestJson('/api/workouts', {
    method: 'POST',
    body: JSON.stringify(workoutInput),
  });
  return data.workout;
}

export async function toggleWorkoutCompletion(id, completed) {
  const data = await requestJson(`/api/workouts/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  });
  return data.workout;
}

export async function deleteWorkout(id) {
  return requestJson(`/api/workouts/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchWorkoutDetails(id) {
  const data = await requestGraphQL(GET_WORKOUT_DETAILS_QUERY, { id });
  return data.workoutDetails;
}

export async function toggleExerciseCompletion(workoutId, exerciseId) {
  const data = await requestGraphQL(TOGGLE_EXERCISE_MUTATION, {
    workoutId,
    exerciseId,
  });
  return data.workoutDetails;
}
