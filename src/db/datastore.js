const fs = require('fs');
const path = require('path');
const Datastore = require('nedb-promises');
const { DB_PATH } = require('../config/env');

const dbDirectory = path.dirname(DB_PATH);
const dbFileName = path.basename(DB_PATH, path.extname(DB_PATH));

if (!fs.existsSync(dbDirectory)) {
  fs.mkdirSync(dbDirectory, { recursive: true });
}

const jobsDb = Datastore.create({
  filename: path.join(dbDirectory, `${dbFileName}.jobs.db`),
  autoload: true
});

const applicationsDb = Datastore.create({
  filename: path.join(dbDirectory, `${dbFileName}.applications.db`),
  autoload: true
});

let indexed = false;

async function initializeDatastores() {
  if (indexed) {
    return;
  }

  await jobsDb.ensureIndex({ fieldName: 'id', unique: true });
  await applicationsDb.ensureIndex({ fieldName: 'id', unique: true });
  await applicationsDb.ensureIndex({ fieldName: 'jobId' });
  await applicationsDb.ensureIndex({ fieldName: 'jobEmailKey', unique: true });

  indexed = true;
}

module.exports = {
  jobsDb,
  applicationsDb,
  initializeDatastores
};
