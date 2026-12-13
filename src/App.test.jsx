import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HttpResponse, http } from 'msw';
import { graphql } from 'msw/graphql';
import App from './App.jsx';
import { server } from './mocks/server.js';

const graphqlApi = graphql.link('/graphql');

describe('GymBro Tracker - Pruebas de integración con MSW', () => {
  it('lista los entrenamientos desde la API REST mock y muestra estadísticas', async () => {
    render(<App />);

    expect(screen.getByText(/Cargando entrenamientos/i)).toBeInTheDocument();

    expect(await screen.findByText('Fuerza Tren Superior')).toBeInTheDocument();
    expect(screen.getByText('Cardio Intervalos HIIT')).toBeInTheDocument();
    expect(screen.getByText('Piernas y Glúteos Potencia')).toBeInTheDocument();

    expect(screen.getByTestId('stat-total')).toHaveTextContent('5');
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-minutes')).toHaveTextContent('190 min');
    expect(screen.getByTestId('stat-sessions')).toHaveTextContent('15');
  });

  it('obtiene detalles individuales desde la API GraphQL mock y permite marcar ejercicios', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Fuerza Tren Superior');

    await user.click(screen.getByRole('button', { name: 'Ver detalles de Fuerza Tren Superior' }));

    const detailPanel = await screen.findByTestId('workout-detail');
    expect(within(detailPanel).getByText('380 kcal')).toBeInTheDocument();
    expect(within(detailPanel).getByText('Press de banca con barra')).toBeInTheDocument();
    expect(within(detailPanel).getByText('8-10 reps')).toBeInTheDocument();
    expect(within(detailPanel).getByText(/0 de 4 completados \(0%\)/i)).toBeInTheDocument();

    const exerciseCheckbox = within(detailPanel).getByRole('checkbox', {
      name: /Press de banca con barra/i,
    });
    await user.click(exerciseCheckbox);

    await waitFor(() => {
      expect(within(detailPanel).getByText(/1 de 4 completados \(25%\)/i)).toBeInTheDocument();
    });

    await user.click(within(detailPanel).getByRole('button', { name: 'Cerrar detalles' }));
    expect(screen.queryByTestId('workout-detail')).not.toBeInTheDocument();
  });

  it('filtra entrenamientos por categoría, búsqueda y estado', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Fuerza Tren Superior');

    await user.click(screen.getByRole('button', { name: 'Cardio' }));

    await waitFor(() => {
      expect(screen.getByText('Cardio Intervalos HIIT')).toBeInTheDocument();
      expect(screen.queryByText('Fuerza Tren Superior')).not.toBeInTheDocument();
    });

    await user.selectOptions(screen.getByLabelText(/Estado/i), 'completed');
    expect(screen.getByText('Cardio Intervalos HIIT')).toBeInTheDocument();
    expect(screen.queryByText('Resistencia Ciclismo Indoor')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Estado/i), 'pending');
    expect(screen.getByText('Resistencia Ciclismo Indoor')).toBeInTheDocument();
    expect(screen.queryByText('Cardio Intervalos HIIT')).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/Buscar entrenamiento/i), 'Inexistente');

    expect(
      await screen.findByText(/No hay entrenamientos que coincidan con tu filtro/i),
    ).toBeInTheDocument();
  });

  it('permite registrar un nuevo entrenamiento con ejercicios y consultar sus detalles', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Fuerza Tren Superior');

    await user.click(screen.getByRole('button', { name: '+ Registrar entrenamiento' }));

    // Validación: título vacío
    await user.click(screen.getByRole('button', { name: 'Guardar entrenamiento' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ingresa un título para el entrenamiento.',
    );

    await user.type(screen.getByLabelText('Título del entrenamiento'), 'Circuito Metabólico');

    // Validación: duración inválida
    const durationInput = screen.getByLabelText('Duración (min)');
    await user.clear(durationInput);
    await user.type(durationInput, '0');
    await user.click(screen.getByRole('button', { name: 'Guardar entrenamiento' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'La duración debe ser mayor a 0 minutos.',
    );

    await user.clear(durationInput);
    await user.type(durationInput, '35');

    // Validación: ejercicio sin nombre
    await user.click(screen.getByRole('button', { name: 'Guardar entrenamiento' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Agrega al menos un ejercicio con nombre.');

    await user.selectOptions(screen.getByLabelText('Categoría'), 'HIIT');
    await user.selectOptions(screen.getByLabelText('Nivel'), 'Avanzado');

    const caloriesInput = screen.getByLabelText('Calorías estimadas (kcal)');
    await user.clear(caloriesInput);
    await user.type(caloriesInput, '410');

    await user.type(
      screen.getByLabelText('Descripción'),
      'Sesión metabólica intensa de cuerpo completo.',
    );

    await user.type(screen.getByLabelText('Ejercicio 1'), 'Kettlebell Swing');
    await user.click(screen.getByRole('button', { name: '+ Agregar ejercicio' }));
    await user.type(screen.getByLabelText('Ejercicio 2'), 'Box Jumps');

    await user.click(screen.getByRole('button', { name: '+ Agregar ejercicio' }));
    await user.click(screen.getByRole('button', { name: 'Quitar ejercicio 3' }));

    await user.click(screen.getByRole('button', { name: 'Guardar entrenamiento' }));

    expect(await screen.findByText('Circuito Metabólico')).toBeInTheDocument();
    expect(screen.getByText(/Plan "Circuito Metabólico" registrado con éxito/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ver detalles de Circuito Metabólico' }));
    const detailPanel = await screen.findByTestId('workout-detail');
    expect(within(detailPanel).getByText('410 kcal')).toBeInTheDocument();
    expect(within(detailPanel).getByText('Kettlebell Swing')).toBeInTheDocument();
    expect(within(detailPanel).getByText('Box Jumps')).toBeInTheDocument();
  });

  it('permite completar y eliminar un entrenamiento limpiando el detalle activo', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Fuerza Tren Superior');

    await user.click(screen.getByRole('button', { name: 'Ver detalles de Fuerza Tren Superior' }));
    await screen.findByTestId('workout-detail');

    await user.click(
      screen.getByRole('button', { name: 'Marcar Fuerza Tren Superior como completado' }),
    );
    expect(
      await screen.findByText(/"Fuerza Tren Superior" marcado como completado\./i),
    ).toBeInTheDocument();
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Eliminar Fuerza Tren Superior' }));

    await waitFor(() => {
      expect(screen.queryByText('Fuerza Tren Superior')).not.toBeInTheDocument();
    });
    expect(screen.queryByTestId('workout-detail')).not.toBeInTheDocument();
    expect(screen.getByText('Entrenamiento eliminado del plan.')).toBeInTheDocument();
  });

  it('muestra error y permite reintentar cuando falla la API REST o GraphQL', async () => {
    server.use(
      http.get('/api/workouts', () =>
        HttpResponse.json({ message: 'Servicio REST no disponible' }, { status: 500 }),
      ),
    );

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Servicio REST no disponible');

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Reintentar carga' }));

    expect(await screen.findByText('Fuerza Tren Superior')).toBeInTheDocument();

    server.use(
      graphqlApi.query('GetWorkoutDetails', () =>
        HttpResponse.json({
          errors: [{ message: 'Fallo temporal en GraphQL' }],
        }),
      ),
    );

    await user.click(screen.getByRole('button', { name: 'Ver detalles de Fuerza Tren Superior' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo temporal en GraphQL');

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByTestId('workout-detail')).toBeInTheDocument();
  });
});
