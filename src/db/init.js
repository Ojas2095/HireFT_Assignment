const { initializeDatastores } = require('./datastore');

async function run() {
  await initializeDatastores();
  console.log('Database initialized successfully.');
}

run().catch((error) => {
  console.error('Database initialization failed:', error.message);
  process.exit(1);
});
