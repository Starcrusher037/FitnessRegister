import { useState } from 'react';

const EMPTY_EXERCISE = { name: '', sets: 3, reps: '12 reps', restSeconds: 60 };

export function WorkoutForm({ onCreateWorkout, onCancel, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('35');
  const [category, setCategory] = useState('Fuerza');
  const [level, setLevel] = useState('Intermedio');
  const [caloriesBurned, setCaloriesBurned] = useState('300');
  const [description, setDescription] = useState('');
  const [exercises, setExercises] = useState([{ ...EMPTY_EXERCISE }]);
  const [validationError, setValidationError] = useState('');

  function handleExerciseChange(index, field, value) {
    setExercises((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  }

  function handleAddExerciseRow() {
    setExercises((prev) => [...prev, { ...EMPTY_EXERCISE }]);
  }

  function handleRemoveExerciseRow(index) {
    setExercises((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Ingresa un título para el entrenamiento.');
      return;
    }

    const parsedDuration = Number(duration);
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      setValidationError('La duración debe ser mayor a 0 minutos.');
      return;
    }

    const validExercises = exercises.filter((ex) => ex.name.trim().length > 0);
    if (validExercises.length === 0) {
      setValidationError('Agrega al menos un ejercicio con nombre.');
      return;
    }

    await onCreateWorkout({
      title: title.trim(),
      duration: parsedDuration,
      category,
      level,
      caloriesBurned: Number(caloriesBurned) || parsedDuration * 8,
      description: description.trim(),
      exercises: validExercises.map((ex) => ({
        name: ex.name.trim(),
        sets: Number(ex.sets) || 3,
        reps: ex.reps.trim() || '10 reps',
        restSeconds: Number(ex.restSeconds) || 60,
      })),
    });
  }

  return (
    <section className="form-card" aria-label="Registrar nuevo entrenamiento">
      <div className="form-header">
        <h2>Registrar nuevo plan de entrenamiento</h2>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          Cancelar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="workout-form" noValidate>
        {validationError && (
          <p className="form-error" role="alert">
            {validationError}
          </p>
        )}

        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="workout-title">Título del entrenamiento</label>
            <input
              id="workout-title"
              type="text"
              placeholder="Ej. Circuito Full Body"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="workout-duration">Duración (min)</label>
            <input
              id="workout-duration"
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="workout-category">Categoría</label>
            <select
              id="workout-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Fuerza">Fuerza</option>
              <option value="Cardio">Cardio</option>
              <option value="HIIT">HIIT</option>
              <option value="Movilidad">Movilidad</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="workout-level">Nivel</label>
            <select
              id="workout-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="Principiante">Principiante</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="workout-calories">Calorías estimadas (kcal)</label>
            <input
              id="workout-calories"
              type="number"
              min="1"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value)}
            />
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="workout-description">Descripción</label>
            <textarea
              id="workout-description"
              rows="2"
              placeholder="Objetivo del plan y enfoque principal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="exercises-builder">
          <div className="exercises-builder-head">
            <h3>Ejercicios del plan</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleAddExerciseRow}
            >
              + Agregar ejercicio
            </button>
          </div>

          {exercises.map((exercise, index) => (
            <div key={index} className="exercise-row">
              <div className="form-field">
                <label htmlFor={`exercise-name-${index}`}>Ejercicio {index + 1}</label>
                <input
                  id={`exercise-name-${index}`}
                  type="text"
                  placeholder="Nombre del ejercicio"
                  value={exercise.name}
                  onChange={(e) => handleExerciseChange(index, 'name', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor={`exercise-sets-${index}`}>Series</label>
                <input
                  id={`exercise-sets-${index}`}
                  type="number"
                  min="1"
                  value={exercise.sets}
                  onChange={(e) => handleExerciseChange(index, 'sets', e.target.value)}
                />
              </div>

              <div className="form-field">
                <label htmlFor={`exercise-reps-${index}`}>Repeticiones</label>
                <input
                  id={`exercise-reps-${index}`}
                  type="text"
                  placeholder="Ej. 12 reps"
                  value={exercise.reps}
                  onChange={(e) => handleExerciseChange(index, 'reps', e.target.value)}
                />
              </div>

              {exercises.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm remove-row-btn"
                  onClick={() => handleRemoveExerciseRow(index)}
                  aria-label={`Quitar ejercicio ${index + 1}`}
                >
                  Quitar
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar entrenamiento'}
          </button>
        </div>
      </form>
    </section>
  );
}
