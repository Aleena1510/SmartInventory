import { body } from 'express-validator';

export const productValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 120 })
    .withMessage('Product name cannot exceed 120 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be 0 or greater')
    .toFloat(),
  body('quantity')
    .isInt({ min: 0 })
    .withMessage('Quantity must be a whole number 0 or greater')
    .toInt(),
  body('category').isMongoId().withMessage('Valid category is required'),
];

export const categoryValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 60 })
    .withMessage('Category name must be between 2 and 60 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description cannot exceed 300 characters'),
];
