const sequelize = require('../src/db');
const FirmwareUpdateSchedule = require('../src/models/firmwareUpdateSchedule');
const FirmwareScheduleService = require('../src/services/firmwareScheduleService');

beforeAll(async () => {
  process.env.SQLITE_FILE = ':memory:';
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

test('creates schedule and lists it', async () => {
  const rec = await FirmwareScheduleService.createSchedule({ device_group_id: 'group-1', firmware_version: 'v1.2.3', scheduled_at: null, created_by: 'user-1' });
  expect(rec).toBeDefined();
  const list = await FirmwareScheduleService.listSchedules({ groupId: 'group-1' });
  expect(list.length).toBeGreaterThan(0);
});

test('cancels pending schedule', async () => {
  const rec = await FirmwareScheduleService.createSchedule({ device_group_id: 'group-1', firmware_version: 'v9.9.9', scheduled_at: null, created_by: 'user-1' });
  const cancelled = await FirmwareScheduleService.cancelSchedule(rec.id, { id: 'user-1' });
  expect(cancelled.status).toBe('cancelled');
});
