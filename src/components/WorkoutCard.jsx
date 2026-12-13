export function WorkoutCard({
  workout,
  isSelected,
  onSelect,
  onToggleComplete,
  onDelete,
  isUpdating,
}) {
  const categorySlug = workout.category.toLowerCase().replace(/\s+/g, '-');

  return (
    <article
      className={`workout-card ${workout.completed ? 'is-completed' : ''} ${
        isSelected ? 'is-selected' : ''
      }`}
      data-testid={`workout-card-${workout.id}`}
    >
      <div className="workout-card-top">
        <span className={`category-badge badge-${categorySlug}`}>{workout.category}</span>
        <span className="level-badge">{workout.level}</span>
      </div>

      <h3 className="workout-title">{workout.title}</h3>

      <div className="workout-meta">
        <span>⏱ {workout.duration} min</span>
        <span>🔥 {workout.completedSessions} sesiones</span>
      </div>

      <div className="workout-card-actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onSelect(workout.id)}
          aria-label={`Ver detalles de ${workout.title}`}
        >
          {isSelected ? 'Viendo detalles' : 'Ver detalles'}
        </button>

        <button
          type="button"
          className={`btn ${workout.completed ? 'btn-success' : 'btn-outline'}`}
          disabled={isUpdating}
          onClick={() => onToggleComplete(workout.id, !workout.completed)}
          aria-label={
            workout.completed
              ? `Marcar ${workout.title} como pendiente`
              : `Marcar ${workout.title} como completado`
          }
        >
          {workout.completed ? '✓ Completado' : 'Completar'}
        </button>

        <button
          type="button"
          className="btn btn-danger-ghost"
          disabled={isUpdating}
          onClick={() => onDelete(workout.id)}
          aria-label={`Eliminar ${workout.title}`}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}
