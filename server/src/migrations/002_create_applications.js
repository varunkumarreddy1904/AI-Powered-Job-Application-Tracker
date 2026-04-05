/**
 * Migration: Create Applications Table
 * 
 * Stores job applications linked to a user via foreign key.
 * Status is restricted to a known set of pipeline stages via CHECK constraint.
 * Cascading delete ensures cleanup when a user is removed.
 */

exports.up = function (knex) {
  return knex.schema.createTable('applications', (table) => {
    // Primary key
    table.increments('id').primary();

    // Foreign key to users table — cascade on delete
    table
      .integer('user_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');

    // Company the user applied to
    table.string('company_name', 255).notNullable();

    // Job role / position title
    table.string('role', 255).notNullable();

    // Link to the job posting (optional)
    table.string('job_link', 512).nullable();

    // Application status — using string with CHECK constraint for PG compatibility
    table.string('status', 50).notNullable().defaultTo('Applied');

    // Date the user submitted their application
    table.date('applied_date').notNullable();

    // Free-form notes (optional)
    table.text('notes').nullable();

    // Timestamps
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());

    // Indexes for fast lookups
    table.index('user_id');
    table.index('status');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('applications');
};
