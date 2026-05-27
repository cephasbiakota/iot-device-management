const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/db');

beforeAll(async () => {
  process.env.SQLITE_FILE = ':memory:';
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

test('POST create schedule and GET list', async () => {
  const payload = { device_group_id: 'group-1', firmware_version: 'v0.0.1', scheduled_at: null };
  const resPost = await request(app).post('/api/firmware/schedules').set('Authorization', 'Bearer allow-device-update').send(payload);
  expect(resPost.status).toBe(201);
  const resGet = await request(app).get('/api/firmware/schedules').set('Authorization', 'Bearer allow-device-update');
  expect(resGet.status).toBe(200);
  expect(Array.isArray(resGet.body)).toBe(true);
  expect(resGet.body.find(r => r.device_group_id === 'group-1')).toBeTruthy();
});

test('unauthenticated blocked', async () => {
  const res = await request(app).post('/api/firmware/schedules').send({ device_group_id: 'group-1', firmware_version: 'v0' });
  expect(res.status).toBe(401);
});
