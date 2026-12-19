import { Router } from 'express';
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categoryValidator } from '../validators/product.validator.js';

const router = Router();

router.get('/', listCategories);
router.post('/', protect, adminOnly, categoryValidator, validate, createCategory);
router.put('/:id', protect, adminOnly, categoryValidator, validate, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

export default router;
