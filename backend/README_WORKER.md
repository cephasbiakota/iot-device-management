README: Firmware schedule worker

Assumptions:
- Backend is a small Express app using SQLite (for demo). In prod, point Sequelize at Postgres/MySQL and run migrations.

Run worker once:

```bash
cd backend
node src/worker/firmware_dispatcher.js
```

Run tests:

```bash
cd backend
npm install
npm test
```

Notes:
- The dispatcher is implemented to run once. In production, configure your job scheduler (cron, systemd timer, or job runner) to execute `node src/worker/firmware_dispatcher.js` every minute.
- Authentication is a minimal stub. Replace `requireAuth` with your real auth middleware and permission checks.
