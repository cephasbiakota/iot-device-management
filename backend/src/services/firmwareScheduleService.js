const { v4: uuidv4 } = require('uuid');
const FirmwareUpdateSchedule = require('../models/firmwareUpdateSchedule');
const deviceManager = require('./deviceManager');

class FirmwareScheduleService {
  static async createSchedule({ device_group_id, firmware_version, scheduled_at, created_by }) {
    // Basic validation: ensure group has devices
    const devices = await deviceManager.getDevicesByGroup(device_group_id);
    if (!devices || devices.length === 0) {
      const err = new Error('Device group not found or has no devices');
      err.code = 'NO_DEVICES';
      throw err;
    }

    const id = uuidv4();
    const record = await FirmwareUpdateSchedule.create({
      id,
      device_group_id,
      firmware_version,
      scheduled_at: scheduled_at || null,
      created_by: created_by || null,
      status: 'pending'
    });
    return record;
  }

  static async listSchedules({ groupId, status, limit = 100 }) {
    const where = {};
    if (groupId) where.device_group_id = groupId;
    if (status) where.status = status;
    const rows = await FirmwareUpdateSchedule.findAll({ where, limit, order: [['scheduled_at', 'ASC']] });
    return rows;
  }

  static async cancelSchedule(id, user) {
    const rec = await FirmwareUpdateSchedule.findByPk(id);
    if (!rec) throw Object.assign(new Error('Not found'), { status: 404 });
    if (rec.status !== 'pending') throw Object.assign(new Error('Only pending schedules can be cancelled'), { status: 400 });
    rec.status = 'cancelled';
    await rec.save();
    return rec;
  }

  static async dispatchDueSchedules({ olderThanMinutes = 2 } = {}) {
    const now = new Date();
    const cutoff = new Date(now.getTime() - olderThanMinutes * 60000);
    // Find pending schedules where scheduled_at <= now OR scheduled_at IS NULL and created_at >= cutoff
    const { Op } = require('sequelize');
    const pending = await FirmwareUpdateSchedule.findAll({
      where: {
        status: 'pending',
        [Op.or]: [
          { scheduled_at: { [Op.lte]: now } },
          { scheduled_at: null }
        ]
      }
    });

    for (const s of pending) {
      // skip immediate null-scheduled that are older than cutoff
      if (!s.scheduled_at && new Date(s.created_at) < cutoff) continue;
      // idempotency: if already has dispatch_token or status changed, skip
      if (s.dispatch_token || s.status !== 'pending') continue;

      // mark in_progress with a dispatch token
      s.dispatch_token = uuidv4();
      s.status = 'in_progress';
      await s.save();

      try {
        const devices = await deviceManager.getDevicesByGroup(s.device_group_id);
        const results = [];
        for (const d of devices) {
          try {
            const res = await deviceManager.enqueueFirmwareUpdate(d.id, s.firmware_version, s.id);
            results.push({ device: d.id, success: !!res.success });
          } catch (err) {
            results.push({ device: d.id, success: false, error: err.message });
          }
        }
        const failed = results.filter(r => !r.success);
        if (failed.length === 0) {
          s.status = 'completed';
          s.last_error = null;
        } else {
          s.status = 'failed';
          s.last_error = JSON.stringify({ failed, summary: `${failed.length} devices failed` });
        }
        await s.save();
        console.log(`Dispatched schedule ${s.id}: ${s.status}`);
      } catch (err) {
        s.status = 'failed';
        s.last_error = err.message;
        await s.save();
        console.error('Error dispatching schedule', s.id, err);
      }
    }
  }
}

module.exports = FirmwareScheduleService;
