/**
 * User Model
 * 
 * Thin abstraction over Knex queries for the users table.
 * Encapsulates all database operations related to user accounts.
 */

const db = require('../config/db');

const User = {
  /**
   * Create a new user account
   * @param {string} name - User's display name
   * @param {string} email - User's email (must be unique)
   * @param {string} passwordHash - bcrypt-hashed password
   * @returns {Promise<Object>} The created user record (id, name, email, created_at)
   */
  async create(name, email, passwordHash) {
    const [user] = await db('users')
      .insert({
        name,
        email,
        password_hash: passwordHash,
      })
      .returning(['id', 'name', 'email', 'created_at']);

    return user;
  },

  /**
   * Find a user by their email address
   * @param {string} email - Email to search for
   * @returns {Promise<Object|undefined>} User record or undefined if not found
   */
  async findByEmail(email) {
    const user = await db('users')
      .where({ email })
      .first();

    return user;
  },

  /**
   * Find a user by their ID
   * @param {number} id - User ID
   * @returns {Promise<Object|undefined>} User record or undefined if not found
   */
  async findById(id) {
    const user = await db('users')
      .where({ id })
      .select('id', 'name', 'email', 'created_at')
      .first();

    return user;
  },
};

module.exports = User;
