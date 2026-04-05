/**
 * Knex Configuration File
 * 
 * Defines database connection settings for development and test environments.
 * Uses pg driver for PostgreSQL connectivity.
 */

require('dotenv').config();

module.exports = {
  // Development environment configuration
  development: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_NAME || 'job_tracker_db',
    },
    // Migration file locations
    migrations: {
      directory: './src/migrations',
      tableName: 'knex_migrations',
    },
    // Connection pool settings for performance
    pool: {
      min: 2,
      max: 10,
    },
  },

  // Test environment configuration — uses a separate database
  test: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: 'job_tracker_test_db',
    },
    migrations: {
      directory: './src/migrations',
      tableName: 'knex_migrations',
    },
    pool: {
      min: 2,
      max: 10,
    },
  },
};
