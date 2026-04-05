/**
 * Database Connection Module
 * 
 * Creates and exports a Knex instance based on the current NODE_ENV.
 * This single instance is shared across the entire application to
 * leverage connection pooling efficiently.
 */

const knex = require('knex');
const knexConfig = require('../../knexfile');

// Determine which environment config to use (development | test)
const environment = process.env.NODE_ENV || 'development';
const config = knexConfig[environment];

if (!config) {
  throw new Error(`No Knex configuration found for environment: ${environment}`);
}

// Create the Knex instance with the resolved config
const db = knex(config);

module.exports = db;
