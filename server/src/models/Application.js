/**
 * Application Model
 * 
 * Encapsulates all database operations for the applications table.
 * Every query is scoped to a specific user_id to ensure data isolation.
 */

const db = require('../config/db');

const Application = {
  /**
   * Fetch all applications for a user with optional filtering and sorting
   * @param {number} userId - The owner's user ID
   * @param {Object} options - Query options
   * @param {string} [options.status] - Filter by status (Applied, Interview, etc.)
   * @param {string} [options.search] - Search company_name or role
   * @param {string} [options.sortBy] - Column to sort by (default: created_at)
   * @param {string} [options.sortOrder] - Sort direction: asc or desc (default: desc)
   * @returns {Promise<Array>} Array of application records
   */
  async findAllByUser(userId, options = {}) {
    const { status, search, sortBy = 'created_at', sortOrder = 'desc' } = options;

    let query = db('applications').where({ user_id: userId });

    // Filter by status if provided
    if (status) {
      query = query.andWhere({ status });
    }

    // Search by company name or role (case-insensitive)
    if (search) {
      query = query.andWhere(function () {
        this.where('company_name', 'ilike', `%${search}%`)
          .orWhere('role', 'ilike', `%${search}%`);
      });
    }

    // Whitelist allowed sort columns to prevent SQL injection
    const allowedSortColumns = ['company_name', 'role', 'status', 'applied_date', 'created_at', 'updated_at'];
    const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeOrder = sortOrder === 'asc' ? 'asc' : 'desc';

    query = query.orderBy(safeSort, safeOrder);

    return query;
  },

  /**
   * Find a single application by its ID
   * @param {number} id - Application ID
   * @returns {Promise<Object|undefined>} Application record or undefined
   */
  async findById(id) {
    return db('applications').where({ id }).first();
  },

  /**
   * Create a new application
   * @param {Object} data - Application data including user_id
   * @returns {Promise<Object>} The created application record
   */
  async create(data) {
    const [application] = await db('applications')
      .insert({
        user_id: data.user_id,
        company_name: data.company_name,
        role: data.role,
        job_link: data.job_link || null,
        status: data.status || 'Applied',
        applied_date: data.applied_date,
        notes: data.notes || null,
      })
      .returning('*');

    return application;
  },

  /**
   * Update an existing application
   * @param {number} id - Application ID to update
   * @param {Object} data - Fields to update (partial update supported)
   * @returns {Promise<Object>} The updated application record
   */
  async update(id, data) {
    // Build the update payload — only include provided fields
    const updateData = {};
    const allowedFields = ['company_name', 'role', 'job_link', 'status', 'applied_date', 'notes'];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updateData[field] = data[field];
      }
    }

    // Always update the updated_at timestamp
    updateData.updated_at = db.fn.now();

    const [application] = await db('applications')
      .where({ id })
      .update(updateData)
      .returning('*');

    return application;
  },

  /**
   * Delete an application by ID
   * @param {number} id - Application ID to delete
   * @returns {Promise<number>} Number of rows deleted (0 or 1)
   */
  async delete(id) {
    return db('applications').where({ id }).del();
  },
};

module.exports = Application;
