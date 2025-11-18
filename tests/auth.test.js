import request from 'supertest';
import app from '../src/app.js';
import { connectTestDB, clearDB, closeTestDB } from './setupTestDB.js';

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  await connectTestDB();
});

afterEach(async () => {
  await clearDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('POST /api/auth/register', () => {
  it('creates an app and returns api key', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('x-user-id', '661111111111111111111111')
      .set('x-user-email', 'test@example.com')
      .send({ name: 'Test App', origin: 'https://example.com' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('appId');
    expect(res.body).toHaveProperty('apiKey');
  });
});
