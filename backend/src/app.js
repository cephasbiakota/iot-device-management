const express = require('express');
const bodyParser = require('body-parser');
const sequelize = require('./db');
const FirmwareSchedule = require('./models/firmwareUpdateSchedule');
const firmwareRoutes = require('./routes/firmwareSchedules');

const app = express();
app.use(bodyParser.json());

app.use('/api/firmware/schedules', firmwareRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

async function start() {
  await sequelize.sync();
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Backend listening on ${port}`));
}

if (require.main === module) start();

module.exports = app;
