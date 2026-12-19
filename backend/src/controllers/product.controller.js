import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { uploadImage, deleteImage } from '../utils/uploadImage.js';

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listProducts(req, res) {
  const {
    search = '',
    category = '',
    page = 1,
    limit = 12,
    sort = 'newest',
  } = req.query;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const filter = {};
  if (search.trim()) {
    filter.name = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }
  if (category.trim()) {
    filter.category = category.trim();
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .sort(sortOrder)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return res.json({
    products,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
}

export async function getProduct(req, res) {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name')
    .lean();
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }
  return res.json(product);
}

export async function createProduct(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'Product image is required' });
  }

  const categoryExists = await Category.exists({ _id: req.body.category });
  if (!categoryExists) {
    return res.status(400).json({ message: 'Selected category does not exist' });
  }

  const uploaded = await uploadImage(
    req.file.buffer,
    req.file.mimetype,
    req.file.originalname
  );

  const product = await Product.create({
    name: req.body.name.trim(),
    description: req.body.description.trim(),
    price: req.body.price,
    quantity: req.body.quantity,
    category: req.body.category,
    image: uploaded,
  });

  await product.populate('category', 'name');
  return res.status(201).json(product);
}

export async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const categoryExists = await Category.exists({ _id: req.body.category });
  if (!categoryExists) {
    return res.status(400).json({ message: 'Selected category does not exist' });
  }

  if (req.file) {
    const uploaded = await uploadImage(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );
    const oldPublicId = product.image?.publicId;
    product.image = uploaded;
    if (oldPublicId) {
      await deleteImage(oldPublicId);
    }
  }

  product.name = req.body.name.trim();
  product.description = req.body.description.trim();
  product.price = req.body.price;
  product.quantity = req.body.quantity;
  product.category = req.body.category;

  await product.save();
  await product.populate('category', 'name');
  return res.json(product);
}

export async function deleteProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const publicId = product.image?.publicId;
  await product.deleteOne();
  if (publicId) {
    await deleteImage(publicId);
  }

  return res.json({ message: 'Product deleted' });
}
