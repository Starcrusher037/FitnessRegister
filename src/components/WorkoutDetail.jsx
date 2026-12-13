export function WorkoutDetail({
  details,
  loading,
  error,
  onClose,
  onRetry,
  onToggleExercise,
  togglingExerciseId,
}) {
  if (loading) {
    return (
      <aside className="detail-panel" aria-label="Detalles del entrenamiento">
        <div className="detail-state" role="status">
          <div className="spinner" aria-hidden="true" />
          <p>Cargando detalles desde GraphQL...</p>
        </div>
      </aside>
    );
  }

  if (error) {
    return (
      <aside className="detail-panel" aria-label="Detalles del entrenamiento">
        <div className="detail-state is-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            Reintentar
          </button>
        </div>
      </aside>
    );
  }

  if (!details) {
    return (
      <aside className="detail-panel detail-placeholder" aria-label="Detalles del entrenamiento">
        <h3>Detalles del entrenamiento</h3>
        <p>
          Selecciona cualquier rutina del listado para consultar los ejercicios específicos,
          repeticiones, grupos musculares y calorías estimadas.
        </p>
      </aside>
    );
  }

  const completedExercises = details.exercises.filter((ex) => ex.completed).length;
  const totalExercises = details.exercises.length;
  const progressPercent =
    totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

  return (
    <aside className="detail-panel" aria-label="Detalles del entrenamiento" data-testid="workout-detail">
      <div className="detail-header">
        <div>
          <span className="detail-kicker">Detalle GraphQL · {details.category}</span>
          <h2 className="detail-title">{details.title}</h2>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onClose}
          aria-label="Cerrar detalles"
        >
          Cerrar
        </button>
      </div>

      <p className="detail-description">{details.description}</p>

      <div className="detail-metrics">
        <div className="metric-pill">
          <span className="metric-label">Duración</span>
          <strong className="metric-value">{details.duration} min</strong>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Calorías quemadas</span>
          <strong className="metric-value" data-testid="detail-calories">
            {details.caloriesBurned} kcal
          </strong>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Ejercicios</span>
          <strong className="metric-value">{totalExercises}</strong>
        </div>
      </div>

      {details.targetMuscles?.length > 0 && (
        <div className="muscles-section">
          <h4>Músculos objetivo</h4>
          <div className="muscle-tags">
            {details.targetMuscles.map((muscle) => (
              <span key={muscle} className="muscle-tag">
                {muscle}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="exercises-section">
        <div className="exercises-header">
          <h4>Ejercicios y repeticiones</h4>
          <span className="progress-text">
            {completedExercises} de {totalExercises} completados ({progressPercent}%)
          </span>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <ul className="exercise-list">
          {details.exercises.map((exercise) => (
            <li
              key={exercise.id}
              className={`exercise-item ${exercise.completed ? 'is-done' : ''}`}
            >
              <label className="exercise-check">
                <input
                  type="checkbox"
                  checked={exercise.completed}
                  disabled={togglingExerciseId === exercise.id}
                  onChange={() => onToggleExercise(details.id, exercise.id)}
                />
                <span className="exercise-name">{exercise.name}</span>
              </label>
              <div className="exercise-specs">
                <span>{exercise.sets} series</span>
                <span>{exercise.reps}</span>
                {exercise.restSeconds > 0 && <span>{exercise.restSeconds}s descanso</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {details.coachTip && (
        <div className="coach-tip">
          <strong>Consejo técnico:</strong> {details.coachTip}
        </div>
      )}
    </aside>
  );
}
