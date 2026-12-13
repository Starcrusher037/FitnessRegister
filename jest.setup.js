import '@testing-library/jest-dom';
import { server } from './src/mocks/server.js';
import { resetWorkoutsDb } from './src/mocks/data.js';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  resetWorkoutsDb();
});

afterAll(() => {
  server.close();
});
