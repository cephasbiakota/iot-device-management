const sequelize = require('../db');
const FirmwareScheduleService = require('../services/firmwareScheduleService');

async function runOnce() {
  await sequelize.sync();
  console.log('Running firmware_schedule_dispatcher once');
  await FirmwareScheduleService.dispatchDueSchedules({ olderThanMinutes: 2 });
  console.log('Done');
}

if (require.main === module) {
  runOnce().catch(err => {
    console.error('Dispatcher error', err);
    process.exit(1);
  });
}

module.exports = { runOnce };
