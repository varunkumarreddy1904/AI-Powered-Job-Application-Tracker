/**
 * Migration: Alter Job Link Length
 * 
 * Expands the job_link column from VARCHAR(512) to TEXT
 * to accommodate long tracking URLs from providers like Adzuna.
 */

exports.up = function (knex) {
  return knex.schema.alterTable('applications', (table) => {
    table.text('job_link').alter();
  });
};

exports.down = function (knex) {
  return knex.schema.alterTable('applications', (table) => {
    // Note: Reverting to 512 might truncate data in production
    table.string('job_link', 512).alter();
  });
};
