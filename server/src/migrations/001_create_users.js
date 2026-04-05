/**
 * Migration: Create Users Table
 * 
 * Stores registered user accounts with hashed passwords.
 * Email is unique to prevent duplicate registrations.
 */

exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    // Primary key — auto-incrementing integer
    table.increments('id').primary();

    // User's display name
    table.string('name', 255).notNullable();

    // Email address — must be unique for login
    table.string('email', 255).notNullable().unique();

    // bcrypt-hashed password (60 chars for bcrypt, 255 for safety)
    table.string('password_hash', 255).notNullable();

    // Automatically set on row creation
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('users');
};
