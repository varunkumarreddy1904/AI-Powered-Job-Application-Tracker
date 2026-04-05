/**
 * Application Routes
 * 
 * All routes are protected by the verifyToken middleware.
 * Users can only access their own applications (ownership enforced).
 * 
 * POST   /api/applications       — Create a new application
 * GET    /api/applications       — List all applications for the logged-in user
 * PUT    /api/applications/:id   — Update an application (including status for Kanban)
 * DELETE /api/applications/:id   — Delete an application
 */

const express = require('express');
const { validationResult } = require('express-validator');
const verifyToken = require('../middleware/auth');
const Application = require('../models/Application');
const {
  createApplicationValidator,
  updateApplicationValidator,
} = require('../validators/applicationValidator');

const router = express.Router();

// All routes in this file require authentication
router.use(verifyToken);

/**
 * POST /api/applications
 * 
 * Creates a new job application for the authenticated user.
 */
router.post('/', createApplicationValidator, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { company_name, role, job_link, status, applied_date, notes } = req.body;

    // Create the application, associating it with the logged-in user
    const application = await Application.create({
      user_id: req.user.id,
      company_name,
      role,
      job_link,
      status,
      applied_date,
      notes,
    });

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/applications
 * 
 * Returns all applications belonging to the authenticated user.
 * Supports query parameters for filtering and sorting:
 *   ?status=Interview
 *   ?search=Google
 *   ?sortBy=applied_date
 *   ?sortOrder=asc
 */
router.get('/', async (req, res, next) => {
  try {
    const { status, search, sortBy, sortOrder } = req.query;

    const applications = await Application.findAllByUser(req.user.id, {
      status,
      search,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      data: applications,
      count: applications.length,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/applications/:id
 * 
 * Updates an existing application. Enforces ownership — users cannot
 * modify applications belonging to other users.
 * Supports partial updates (only provided fields are changed).
 */
router.put('/:id', updateApplicationValidator, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
      });
    }

    const { id } = req.params;

    // Fetch the existing application
    const existing = await Application.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Ownership check: ensure the application belongs to the requesting user
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to modify this application',
      });
    }

    // Perform the update
    const updated = await Application.update(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/applications/:id
 * 
 * Deletes an application. Enforces ownership — users cannot
 * delete applications belonging to other users.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch the existing application
    const existing = await Application.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Ownership check
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this application',
      });
    }

    await Application.delete(id);

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
