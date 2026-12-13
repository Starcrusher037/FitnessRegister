import { useCallback, useEffect, useMemo, useState } from 'react';
import { WorkoutDetail } from './components/WorkoutDetail.jsx';
import { WorkoutFilters } from './components/WorkoutFilters.jsx';
import { WorkoutForm } from './components/WorkoutForm.jsx';
import { WorkoutList } from './components/WorkoutList.jsx';
import { WorkoutStats } from './components/WorkoutStats.jsx';
import {
  createWorkout,
  deleteWorkout,
  fetchWorkoutDetails,
  fetchWorkouts,
  toggleExerciseCompletion,
  toggleWorkoutCompletion,
} from './services/workoutApi.js';
import './App.css';

export function App() {
  const [workouts, setWorkouts] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [updatingWorkoutId, setUpdatingWorkoutId] = useState(null);
  const [togglingExerciseId, setTogglingExerciseId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchWorkouts({
      category: selectedCategory,
      search: searchQuery,
    })
      .then((items) => {
        if (!cancelled) {
          setWorkouts(items);
          setListError('');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setListError(err.message || 'No se pudieron cargar los entrenamientos.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingList(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, searchQuery, reloadToken]);

  const handleRetryLoad = () => {
    setLoadingList(true);
    setListError('');
    setReloadToken((prev) => prev + 1);
  };

  const loadDetails = useCallback(async (workoutId) => {
    setSelectedWorkoutId(workoutId);
    setDetailLoading(true);
    setDetailError('');
    try {
      const details = await fetchWorkoutDetails(workoutId);
      setSelectedDetails(details);
    } catch (err) {
      setSelectedDetails(null);
      setDetailError(err.message || 'No se pudieron cargar los detalles.');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleToggleComplete = async (workoutId, nextCompleted) => {
    setUpdatingWorkoutId(workoutId);
    setFeedbackMessage('');
    try {
      const updated = await toggleWorkoutCompletion(workoutId, nextCompleted);
      setWorkouts((prev) => prev.map((w) => (w.id === workoutId ? updated : w)));
      setFeedbackMessage(
        updated.completed
          ? `"${updated.title}" marcado como completado.`
          : `"${updated.title}" marcado como pendiente.`,
      );
    } catch (err) {
      setListError(err.message || 'No se pudo actualizar el entrenamiento.');
    } finally {
      setUpdatingWorkoutId(null);
    }
  };

  const handleDeleteWorkout = async (workoutId) => {
    setUpdatingWorkoutId(workoutId);
    setFeedbackMessage('');
    try {
      await deleteWorkout(workoutId);
      setWorkouts((prev) => prev.filter((w) => w.id !== workoutId));
      if (selectedWorkoutId === workoutId) {
        setSelectedWorkoutId(null);
        setSelectedDetails(null);
        setDetailError('');
      }
      setFeedbackMessage('Entrenamiento eliminado del plan.');
    } catch (err) {
      setListError(err.message || 'No se pudo eliminar el entrenamiento.');
    } finally {
      setUpdatingWorkoutId(null);
    }
  };

  const handleCreateWorkout = async (payload) => {
    setIsCreating(true);
    setFeedbackMessage('');
    setListError('');
    try {
      const created = await createWorkout(payload);
      setShowCreateForm(false);
      setSelectedCategory('Todos');
      setSearchQuery('');
      setStatusFilter('all');
      setWorkouts((prev) => [created, ...prev]);
      setFeedbackMessage(`Plan "${created.title}" registrado con éxito.`);
    } catch (err) {
      setListError(err.message || 'No se pudo registrar el entrenamiento.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleExercise = async (workoutId, exerciseId) => {
    setTogglingExerciseId(exerciseId);
    try {
      const updatedDetails = await toggleExerciseCompletion(workoutId, exerciseId);
      setSelectedDetails(updatedDetails);
    } catch (err) {
      setDetailError(err.message || 'No se pudo actualizar el ejercicio.');
    } finally {
      setTogglingExerciseId(null);
    }
  };

  const filteredWorkouts = useMemo(() => {
    if (statusFilter === 'pending') {
      return workouts.filter((w) => !w.completed);
    }
    if (statusFilter === 'completed') {
      return workouts.filter((w) => w.completed);
    }
    return workouts;
  }, [workouts, statusFilter]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="brand-eyebrow">Seguimiento Deportivo · REST + GraphQL</p>
          <h1 className="brand-title">GymBro Tracker</h1>
          <p className="brand-subtitle">
            Organiza tus rutinas, consulta ejercicios detallados y registra tu progreso diario.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => setShowCreateForm((prev) => !prev)}
        >
          {showCreateForm ? 'Cerrar formulario' : '+ Registrar entrenamiento'}
        </button>
      </header>

      <main className="app-main">
        <WorkoutStats workouts={workouts} />

        {feedbackMessage && (
          <div className="toast-banner" role="status">
            {feedbackMessage}
          </div>
        )}

        {showCreateForm && (
          <WorkoutForm
            onCreateWorkout={handleCreateWorkout}
            onCancel={() => setShowCreateForm(false)}
            isSubmitting={isCreating}
          />
        )}

        <WorkoutFilters
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
        />

        <div className="content-layout">
          <section className="list-column" aria-label="Listado de entrenamientos">
            {loadingList ? (
              <div className="loading-panel" role="status">
                <div className="spinner" aria-hidden="true" />
                <p>Cargando entrenamientos...</p>
              </div>
            ) : listError ? (
              <div className="error-panel" role="alert">
                <p>{listError}</p>
                <button type="button" className="btn btn-primary" onClick={handleRetryLoad}>
                  Reintentar carga
                </button>
              </div>
            ) : (
              <WorkoutList
                workouts={filteredWorkouts}
                selectedWorkoutId={selectedWorkoutId}
                onSelectWorkout={loadDetails}
                onToggleComplete={handleToggleComplete}
                onDeleteWorkout={handleDeleteWorkout}
                updatingWorkoutId={updatingWorkoutId}
              />
            )}
          </section>

          <WorkoutDetail
            details={selectedDetails}
            loading={detailLoading}
            error={detailError}
            onClose={() => {
              setSelectedWorkoutId(null);
              setSelectedDetails(null);
              setDetailError('');
            }}
            onRetry={() => selectedWorkoutId && loadDetails(selectedWorkoutId)}
            onToggleExercise={handleToggleExercise}
            togglingExerciseId={togglingExerciseId}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
