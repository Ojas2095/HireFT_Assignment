const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const DB_PATH = process.env.DB_PATH || './data/app.db';

module.exports = {
  PORT,
  DB_PATH: path.resolve(DB_PATH)
};
