import { Router } from 'express';
import {
  getStats,
  listAllOrders,
  updateOrderStatus,
  listUsers,
  getUserDetails,
  toggleUserStatus,
  deleteUser,
} from '../controllers/admin.controller.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateOrderStatusValidator } from '../validators/order.validator.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/orders', listAllOrders);
router.patch(
  '/orders/:id/status',
  updateOrderStatusValidator,
  validate,
  updateOrderStatus
);
router.get('/users', listUsers);
router.get('/users/:id', getUserDetails);
router.patch('/users/:id/status', toggleUserStatus);
router.delete('/users/:id', deleteUser);

export default router;
