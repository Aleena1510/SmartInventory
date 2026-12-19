import { body } from 'express-validator';
import { isValidPhoneWithCountryCode, PHONE_ERROR_MSG } from './phone.js';

export const placeOrderValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.productId').isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Item quantity must be at least 1')
    .toInt(),
  body('shippingAddress')
    .trim()
    .notEmpty()
    .withMessage('Shipping address is required')
    .isLength({ max: 300 })
    .withMessage('Shipping address too long'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .isLength({ max: 20 })
    .withMessage('Phone number too long')
    .custom(isValidPhoneWithCountryCode)
    .withMessage(PHONE_ERROR_MSG),
];

export const updateOrderStatusValidator = [
  body('status')
    .isIn(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'])
    .withMessage('Invalid order status'),
];
