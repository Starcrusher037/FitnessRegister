export const INITIAL_WORKOUTS = [
  {
    id: 'w-1',
    title: 'Fuerza Tren Superior',
    duration: 45,
    category: 'Fuerza',
    level: 'Intermedio',
    completed: false,
    completedSessions: 3,
    description:
      'Rutina enfocada en hipertrofia y fuerza funcional para pecho, espalda, hombros y brazos.',
    caloriesBurned: 380,
    targetMuscles: ['Pecho', 'Espalda', 'Hombros', 'Bíceps'],
    coachTip: 'Mantén la técnica controlada en la fase excéntrica durante 2 segundos.',
    exercises: [
      { id: 'ex-1', name: 'Press de banca con barra', sets: 4, reps: '8-10 reps', restSeconds: 90, completed: false },
      { id: 'ex-2', name: 'Remo con mancuerna', sets: 4, reps: '10 reps', restSeconds: 75, completed: false },
      { id: 'ex-3', name: 'Press militar de pie', sets: 3, reps: '10 reps', restSeconds: 60, completed: false },
      { id: 'ex-4', name: 'Dominadas asistidas', sets: 3, reps: '8 reps', restSeconds: 90, completed: false },
    ],
  },
  {
    id: 'w-2',
    title: 'Cardio Intervalos HIIT',
    duration: 30,
    category: 'Cardio',
    level: 'Avanzado',
    completed: true,
    completedSessions: 5,
    description:
      'Sesión de alta intensidad por intervalos diseñada para mejorar la capacidad aeróbica y quemar calorías.',
    caloriesBurned: 420,
    targetMuscles: ['Sistema cardiovascular', 'Piernas', 'Core'],
    coachTip: 'Da el máximo en cada bloque de 40 segundos y aprovecha los 20 segundos de recuperación.',
    exercises: [
      { id: 'ex-5', name: 'Sprints en cinta o exterior', sets: 6, reps: '40s trabajo / 20s descanso', restSeconds: 20, completed: true },
      { id: 'ex-6', name: 'Burpees explosivos', sets: 4, reps: '15 reps', restSeconds: 30, completed: true },
      { id: 'ex-7', name: 'Saltos a la cuerda', sets: 4, reps: '60 segundos', restSeconds: 30, completed: true },
    ],
  },
  {
    id: 'w-3',
    title: 'Piernas y Glúteos Potencia',
    duration: 50,
    category: 'Fuerza',
    level: 'Intermedio',
    completed: false,
    completedSessions: 2,
    description:
      'Entrenamiento completo de tren inferior orientado a ganancia de fuerza y estabilidad articular.',
    caloriesBurned: 460,
    targetMuscles: ['Cuádriceps', 'Glúteos', 'Isquiotibiales'],
    coachTip: 'Activa el core antes de bajar en cada sentadilla y mantén las rodillas alineadas.',
    exercises: [
      { id: 'ex-8', name: 'Sentadilla trasera', sets: 4, reps: '8 reps', restSeconds: 120, completed: false },
      { id: 'ex-9', name: 'Peso muerto rumano', sets: 4, reps: '10 reps', restSeconds: 90, completed: false },
      { id: 'ex-10', name: 'Zancadas caminando', sets: 3, reps: '12 reps por pierna', restSeconds: 60, completed: false },
      { id: 'ex-11', name: 'Hip thrust con barra', sets: 3, reps: '12 reps', restSeconds: 75, completed: false },
    ],
  },
  {
    id: 'w-4',
    title: 'Movilidad y Core Activo',
    duration: 25,
    category: 'Movilidad',
    level: 'Principiante',
    completed: false,
    completedSessions: 4,
    description:
      'Flujo dinámico para mejorar la movilidad de cadera, columna torácica y estabilidad abdominal.',
    caloriesBurned: 165,
    targetMuscles: ['Core', 'Cadera', 'Zona lumbar'],
    coachTip: 'Sincroniza cada transición con una respiración nasal profunda y pausada.',
    exercises: [
      { id: 'ex-12', name: 'Plancha frontal con toque de hombros', sets: 3, reps: '16 reps', restSeconds: 45, completed: false },
      { id: 'ex-13', name: 'Dead bug controlado', sets: 3, reps: '12 reps', restSeconds: 45, completed: false },
      { id: 'ex-14', name: 'Estiramiento 90/90 de cadera', sets: 3, reps: '45 segundos', restSeconds: 30, completed: false },
    ],
  },
  {
    id: 'w-5',
    title: 'Resistencia Ciclismo Indoor',
    duration: 40,
    category: 'Cardio',
    level: 'Intermedio',
    completed: false,
    completedSessions: 1,
    description:
      'Bloques sostenidos de cadencia media y subidas de resistencia progresiva sobre bicicleta estática.',
    caloriesBurned: 395,
    targetMuscles: ['Cuádriceps', 'Gemelos', 'Sistema cardiovascular'],
    coachTip: 'Mantén una cadencia estable entre 85 y 95 RPM durante los tramos planos.',
    exercises: [
      { id: 'ex-15', name: 'Calentamiento progresivo', sets: 1, reps: '8 minutos', restSeconds: 0, completed: false },
      { id: 'ex-16', name: 'Subidas de resistencia media', sets: 4, reps: '5 minutos', restSeconds: 90, completed: false },
      { id: 'ex-17', name: 'Enfriamiento suave', sets: 1, reps: '5 minutos', restSeconds: 0, completed: false },
    ],
  },
];

let workoutsDb = structuredClone(INITIAL_WORKOUTS);

export function getWorkoutsDb() {
  return workoutsDb;
}

export function setWorkoutsDb(nextWorkouts) {
  workoutsDb = nextWorkouts;
}

export function resetWorkoutsDb() {
  workoutsDb = structuredClone(INITIAL_WORKOUTS);
  return workoutsDb;
}
