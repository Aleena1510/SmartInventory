import { Router } from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderById,
} from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { placeOrderValidator } from '../validators/order.validator.js';

const router = Router();

router.use(protect);
router.post('/', placeOrderValidator, validate, placeOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);

export default router;
