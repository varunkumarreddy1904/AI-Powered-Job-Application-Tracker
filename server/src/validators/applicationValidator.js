/**
 * Application Request Validators
 * 
 * express-validator chains for creating and updating job applications.
 */

const { body } = require('express-validator');

// Allowed status values for the application pipeline
const VALID_STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

/**
 * Validates the create application request body:
 * - company_name: required
 * - role: required
 * - applied_date: required, valid ISO date
 * - status: optional, must be a valid pipeline stage
 * - job_link: optional, must be a valid URL if provided
 * - notes: optional
 */
const createApplicationValidator = [
  body('company_name')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 255 })
    .withMessage('Company name must be 255 characters or less'),

  body('role')
    .trim()
    .notEmpty()
    .withMessage('Role is required')
    .isLength({ max: 255 })
    .withMessage('Role must be 255 characters or less'),

  body('applied_date')
    .notEmpty()
    .withMessage('Applied date is required')
    .isISO8601()
    .withMessage('Applied date must be a valid date (YYYY-MM-DD)'),

  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}`),

  body('job_link')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('Job link must be a valid URL'),

  body('notes')
    .optional()
    .isLength({ max: 5000 })
    .withMessage('Notes must be 5000 characters or less'),
];

/**
 * Validates the update application request body:
 * All fields are optional (partial update), but must pass validation if provided.
 */
const updateApplicationValidator = [
  body('company_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Company name must be 255 characters or less'),

  body('role')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Role cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Role must be 255 characters or less'),

  body('applied_date')
    .optional()
    .isISO8601()
    .withMessage('Applied date must be a valid date (YYYY-MM-DD)'),

  body('status')
    .optional()
    .isIn(VALID_STATUSES)
    .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}`),

  body('job_link')
    .optional({ values: 'falsy' })
    .isURL()
    .withMessage('Job link must be a valid URL'),

  body('notes')
    .optional()
    .isLength({ max: 5000 })
    .withMessage('Notes must be 5000 characters or less'),
];

module.exports = {
  createApplicationValidator,
  updateApplicationValidator,
  VALID_STATUSES,
};
