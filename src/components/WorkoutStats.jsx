export function WorkoutStats({ workouts }) {
  const totalPlans = workouts.length;
  const completedCount = workouts.filter((w) => w.completed).length;
  const totalMinutes = workouts.reduce((sum, w) => sum + Number(w.duration || 0), 0);
  const totalSessions = workouts.reduce((sum, w) => sum + Number(w.completedSessions || 0), 0);

  return (
    <section className="stats-grid" aria-label="Resumen de entrenamientos">
      <article className="stat-card">
        <span className="stat-label">Planes activos</span>
        <strong className="stat-value" data-testid="stat-total">
          {totalPlans}
        </strong>
      </article>
      <article className="stat-card">
        <span className="stat-label">Completados hoy</span>
        <strong className="stat-value" data-testid="stat-completed">
          {completedCount}
        </strong>
      </article>
      <article className="stat-card">
        <span className="stat-label">Minutos totales</span>
        <strong className="stat-value" data-testid="stat-minutes">
          {totalMinutes} min
        </strong>
      </article>
      <article className="stat-card">
        <span className="stat-label">Sesiones registradas</span>
        <strong className="stat-value" data-testid="stat-sessions">
          {totalSessions}
        </strong>
      </article>
    </section>
  );
}
