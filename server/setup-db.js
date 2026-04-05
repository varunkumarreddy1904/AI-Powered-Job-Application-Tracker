/**
 * Database Setup Script
 * 
 * Creates the development and test databases if they don't exist.
 * Uses the pg driver to connect to PostgreSQL without specifying a database,
 * then issues CREATE DATABASE commands.
 */

const { Client } = require('pg');
require('dotenv').config();

async function setupDatabases() {
  // Connect to the default 'postgres' database to issue CREATE statements
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: 'postgres', // connect to default db
  });

  try {
    await client.connect();

    // Create development database if it doesn't exist
    const devDbName = process.env.DB_NAME || 'job_tracker_db';
    const devCheck = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [devDbName]
    );
    if (devCheck.rowCount === 0) {
      await client.query(`CREATE DATABASE "${devDbName}"`);
      console.log(`✅ Created development database "${devDbName}"`);
    } else {
      console.log(`✅ Development database "${devDbName}" already exists`);
    }

    // Create test database if it doesn't exist
    const testDbName = 'job_tracker_test_db';
    const testCheck = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [testDbName]
    );
    if (testCheck.rowCount === 0) {
      await client.query(`CREATE DATABASE "${testDbName}"`);
      console.log(`✅ Created test database "${testDbName}"`);
    } else {
      console.log(`✅ Test database "${testDbName}" already exists`);
    }
  } catch (error) {
    console.error('❌ Failed to create databases:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

setupDatabases();
