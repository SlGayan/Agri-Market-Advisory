require('dotenv').config();
const app = require('./app');
const prisma = require('./config/database');

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
  console.error('Missing JWT_SECRET or DATABASE_URL. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}  (docs: http://localhost:${PORT}/api/docs)`);
});

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
