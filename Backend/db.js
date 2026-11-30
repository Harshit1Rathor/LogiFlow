const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:your_password@localhost:5432/logiflow_db",
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
