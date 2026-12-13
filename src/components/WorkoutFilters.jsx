const CATEGORIES = ['Todos', 'Fuerza', 'Cardio', 'HIIT', 'Movilidad'];

export function WorkoutFilters({
  selectedCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
}) {
  return (
    <section className="filters-bar" aria-label="Filtros de entrenamientos">
      <div className="search-box">
        <label htmlFor="workout-search" className="sr-only">
          Buscar entrenamiento
        </label>
        <input
          id="workout-search"
          type="search"
          className="search-input"
          placeholder="Buscar entrenamiento por título..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="category-pills" role="group" aria-label="Filtrar por categoría">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              className={`pill-btn ${isActive ? 'is-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => onCategoryChange(category)}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="status-select-wrap">
        <label htmlFor="status-filter" className="status-label">
          Estado:
        </label>
        <select
          id="status-filter"
          className="status-select"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        >
          <option value="all">Todos</option>
          <option value="pending">Pendientes</option>
          <option value="completed">Completados</option>
        </select>
      </div>
    </section>
  );
}
