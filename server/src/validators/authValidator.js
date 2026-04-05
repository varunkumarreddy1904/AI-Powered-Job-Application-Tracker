/**
 * Auth Request Validators
 * 
 * express-validator chains for registration and login endpoints.
 * Each exports an array of validation middleware to be used in routes.
 */

const { body } = require('express-validator');

/**
 * Validates the registration request body:
 * - name: required, trimmed, 2-100 chars
 * - email: required, valid email format, normalized
 * - password: required, minimum 6 chars
 */
const registerValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
];

/**
 * Validates the login request body:
 * - email: required, valid email format
 * - password: required
 */
const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

module.exports = { registerValidator, loginValidator };
