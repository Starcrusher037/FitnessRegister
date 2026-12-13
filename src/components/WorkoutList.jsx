import { WorkoutCard } from './WorkoutCard.jsx';

export function WorkoutList({
  workouts,
  selectedWorkoutId,
  onSelectWorkout,
  onToggleComplete,
  onDeleteWorkout,
  updatingWorkoutId,
}) {
  if (workouts.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p className="empty-title">No hay entrenamientos que coincidan con tu filtro.</p>
        <p className="empty-subtitle">
          Prueba cambiando la categoría o registra un nuevo plan de ejercicio.
        </p>
      </div>
    );
  }

  return (
    <div className="workout-grid" data-testid="workout-list">
      {workouts.map((workout) => (
        <WorkoutCard
          key={workout.id}
          workout={workout}
          isSelected={selectedWorkoutId === workout.id}
          onSelect={onSelectWorkout}
          onToggleComplete={onToggleComplete}
          onDelete={onDeleteWorkout}
          isUpdating={updatingWorkoutId === workout.id}
        />
      ))}
    </div>
  );
}
