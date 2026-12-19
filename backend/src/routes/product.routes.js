import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { productValidator } from '../validators/product.validator.js';

const router = Router();

router.get('/', listProducts);
router.get('/:id', getProduct);
router.post(
  '/',
  protect,
  adminOnly,
  uploadSingleImage,
  productValidator,
  validate,
  createProduct
);
router.put(
  '/:id',
  protect,
  adminOnly,
  uploadSingleImage,
  productValidator,
  validate,
  updateProduct
);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
