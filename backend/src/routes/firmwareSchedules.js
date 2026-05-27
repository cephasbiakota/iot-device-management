const express = require('express');
const router = express.Router();
const FirmwareScheduleService = require('../services/firmwareScheduleService');

// Simple auth middleware stub
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'unauthenticated' });
  // Very small permission check: expect header "Bearer allow-device-update"
  if (!header.includes('allow-device-update')) return res.status(403).json({ error: 'forbidden' });
  req.user = { id: 'user-1' };
  next();
}

router.post('/', requireAuth, async (req, res) => {
  try {
    const { device_group_id, firmware_version, scheduled_at } = req.body;
    const rec = await FirmwareScheduleService.createSchedule({ device_group_id, firmware_version, scheduled_at, created_by: req.user.id });
    res.status(201).json(rec);
  } catch (err) {
    if (err.code === 'NO_DEVICES') return res.status(400).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const { groupId, status, limit } = req.query;
    const rows = await FirmwareScheduleService.listSchedules({ groupId, status, limit: limit ? parseInt(limit, 10) : undefined });
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { cancel, scheduled_at } = req.body;
    if (cancel) {
      const rec = await FirmwareScheduleService.cancelSchedule(id, req.user);
      return res.json(rec);
    }
    if (scheduled_at) {
      // Only allow updating scheduled_at while pending
      const rec = await FirmwareScheduleService.listSchedules({}).then(rows => rows.find(r => r.id === id));
      if (!rec) return res.status(404).json({ error: 'not found' });
      if (rec.status !== 'pending') return res.status(400).json({ error: 'cannot update scheduled_at unless pending' });
      rec.scheduled_at = scheduled_at;
      await rec.save();
      return res.json(rec);
    }
    res.status(400).json({ error: 'nothing to update' });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
