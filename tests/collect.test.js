import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectTestDB, clearDB, closeTestDB } from './setupTestDB.js';
import AppModel from '../src/models/App.js';
import ApiKey from '../src/models/ApiKey.js';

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

describe('POST /api/analytics/collect', () => {
  it('stores an event with a valid api key', async () => {
    const appDoc = await AppModel.create({
      ownerId: new mongoose.Types.ObjectId(),
      name: 'Test',
      origin: 'https://example.com',
    });
    await ApiKey.create({ appId: appDoc._id, key: 'test-key' });

    const payload = {
      event: 'login',
      timestamp: new Date().toISOString(),
      userId: 'user-123',
    };

    const res = await request(app)
      .post('/api/analytics/collect')
      .set('x-api-key', 'test-key')
      .send(payload);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
