import Category from '../models/Category.js';
import Product from '../models/Product.js';

export async function listCategories(_req, res) {
  const categories = await Category.find().sort({ name: 1 }).lean();
  const counts = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const result = categories.map((c) => ({
    ...c,
    productCount: countMap.get(String(c._id)) || 0,
  }));
  return res.json(result);
}

export async function createCategory(req, res) {
  const { name, description = '' } = req.body;
  const category = await Category.create({
    name: name.trim(),
    description: description.trim(),
  });
  return res.status(201).json(category);
}

export async function updateCategory(req, res) {
  const { name, description = '' } = req.body;
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { name: name.trim(), description: description.trim() },
    { new: true, runValidators: true }
  );

  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }
  return res.json(category);
}

export async function deleteCategory(req, res) {
  const inUse = await Product.exists({ category: req.params.id });
  if (inUse) {
    return res
      .status(409)
      .json({ message: 'Cannot delete category while products use it' });
  }

  const deleted = await Category.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: 'Category not found' });
  }
  return res.json({ message: 'Category deleted' });
}
