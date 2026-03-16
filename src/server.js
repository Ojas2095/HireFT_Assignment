const app = require('./app');
const { PORT } = require('./config/env');
const { initializeDatastores } = require('./db/datastore');

async function start() {
  await initializeDatastores();

  app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});
