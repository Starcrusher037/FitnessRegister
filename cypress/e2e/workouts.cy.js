describe('GymBro Tracker - Pruebas E2E', () => {
  beforeEach(() => {
    cy.visit('/');
    cy.contains('Fuerza Tren Superior').should('be.visible');
  });

  it('1. Lista los entrenamientos disponibles y muestra estadísticas iniciales', () => {
    cy.get('[data-testid="workout-list"]').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('be.visible');
    cy.contains('45 min').should('be.visible');
    cy.contains('Cardio Intervalos HIIT').should('be.visible');
    cy.contains('30 min').should('be.visible');

    cy.get('[data-testid="stat-total"]').should('contain', '5');
    cy.get('[data-testid="stat-completed"]').should('contain', '1');
  });

  it('2. Permite ver detalles individuales vía GraphQL y marcar un ejercicio completado', () => {
    cy.get('button[aria-label="Ver detalles de Fuerza Tren Superior"]').click();

    cy.get('[data-testid="workout-detail"]').should('be.visible');
    cy.get('[data-testid="detail-calories"]').should('contain', '380 kcal');
    cy.contains('Press de banca con barra').should('be.visible');
    cy.contains('8-10 reps').should('be.visible');
    cy.contains('0 de 4 completados (0%)').should('be.visible');

    cy.contains('label', 'Press de banca con barra').find('input[type="checkbox"]').click();
    cy.contains('1 de 4 completados (25%)').should('be.visible');
  });

  it('3. Filtra entrenamientos por categoría y búsqueda por título', () => {
    cy.get('.category-pills').contains('button', 'Cardio').click();
    cy.contains('Cardio Intervalos HIIT').should('be.visible');
    cy.contains('Resistencia Ciclismo Indoor').should('be.visible');
    cy.contains('Fuerza Tren Superior').should('not.exist');

    cy.get('#workout-search').type('Ciclismo');
    cy.contains('Resistencia Ciclismo Indoor').should('be.visible');
    cy.contains('Cardio Intervalos HIIT').should('not.exist');

    cy.get('#workout-search').clear().type('Rutina Inexistente');
    cy.contains('No hay entrenamientos que coincidan con tu filtro.').should('be.visible');
  });

  it('4. Permite registrar un nuevo plan de entrenamiento y consultar sus detalles', () => {
    cy.contains('button', '+ Registrar entrenamiento').click();

    cy.get('#workout-title').type('Power Core E2E');
    cy.get('#workout-duration').clear().type('35');
    cy.get('#workout-category').select('HIIT');
    cy.get('#workout-level').select('Avanzado');
    cy.get('#workout-calories').clear().type('340');
    cy.get('#workout-description').type('Plan de alta intensidad creado desde Cypress.');

    cy.get('#exercise-name-0').type('Mountain Climbers');
    cy.get('#exercise-sets-0').clear().type('4');
    cy.get('#exercise-reps-0').clear().type('20 reps');

    cy.contains('button', 'Guardar entrenamiento').click();

    cy.contains('Plan "Power Core E2E" registrado con éxito.').should('be.visible');
    cy.contains('Power Core E2E').should('be.visible');

    cy.get('button[aria-label="Ver detalles de Power Core E2E"]').click();
    cy.get('[data-testid="detail-calories"]').should('contain', '340 kcal');
    cy.contains('Mountain Climbers').should('be.visible');
    cy.contains('20 reps').should('be.visible');
  });

  it('5. Permite completar un entrenamiento y eliminar otro del listado', () => {
    cy.get('button[aria-label="Marcar Fuerza Tren Superior como completado"]').click();
    cy.contains('"Fuerza Tren Superior" marcado como completado.').should('be.visible');
    cy.get('[data-testid="stat-completed"]').should('contain', '2');

    cy.get('button[aria-label="Eliminar Movilidad y Core Activo"]').click();
    cy.contains('Entrenamiento eliminado del plan.').should('be.visible');
    cy.contains('Movilidad y Core Activo').should('not.exist');
  });
});
