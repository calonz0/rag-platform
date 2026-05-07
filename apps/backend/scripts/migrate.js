require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const sql = fs.readFileSync(
    path.join(__dirname, '../src/infrastructure/database/migrations/001_initial.sql'),
    'utf-8'
  );
  console.log('Running migration 001_initial.sql …');
  try {
    await pool.query(sql);
    console.log('✓ Migration complete');
  } catch (err) {
    console.error('✗ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

run();
