import { Router } from 'express';
import {
  getMe,
  updateMe,
  changePassword,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  updateProfileValidator,
  changePasswordValidator,
} from '../validators/auth.validator.js';

const router = Router();

router.use(protect);
router.get('/me', getMe);
router.patch('/me', updateProfileValidator, validate, updateMe);
router.patch('/me/password', changePasswordValidator, validate, changePassword);

export default router;
