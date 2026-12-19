import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { sendEmail } from '../utils/sendEmail.js';
import { statusTemplate } from '../utils/emailTemplates.js';

const NEXT_STATUS = {
  Pending: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export async function getStats(_req, res) {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    lowStockCount,
    statusAgg,
    salesAgg,
    monthlyAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Product.countDocuments({ quantity: { $lte: 5 } }),
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { status: 'Delivered' } },
      { $group: { _id: null, revenue: { $sum: '$total' } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          sales: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Delivered'] }, '$total', 0],
            },
          },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const statusMap = {
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  for (const row of statusAgg) {
    statusMap[row._id] = row.count;
  }

  const ordersByStatus = Object.entries(statusMap).map(([status, count]) => ({
    status,
    count,
  }));

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthlySales = monthlyAgg.map((m) => ({
    month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    sales: Math.round(m.sales * 100) / 100,
    orders: m.orders,
  }));

  return res.json({
    totalUsers,
    totalProducts,
    totalOrders,
    lowStockCount,
    totalRevenue: Math.round((salesAgg[0]?.revenue || 0) * 100) / 100,
    ordersByStatus,
    monthlySales,
  });
}

export async function listAllOrders(req, res) {
  const { status = '', search = '', page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const filter = {};
  if (status.trim()) {
    filter.status = status.trim();
  }
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { 'customer.name': { $regex: escaped, $options: 'i' } },
      { 'customer.email': { $regex: escaped, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return res.json({
    orders,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
}

export async function updateOrderStatus(req, res) {
  const { status } = req.body;
  let order;

  await mongoose.connection.transaction(async (session) => {
    order = await Order.findById(req.params.id).session(session);
    if (!order || !NEXT_STATUS[order.status]?.includes(status)) {
      const err = new Error('Invalid order or status change');
      err.status = 400;
      throw err;
    }

    if (status === 'Cancelled') {
      for (const line of order.items) {
        await Product.updateOne(
          { _id: line.product },
          { $inc: { quantity: line.quantity } },
          { session }
        );
      }
    }

    order.status = status;
    order.statusHistory.push({ status, date: new Date() });
    await order.save({ session });
  });

  await sendEmail({ to: order.customer.email, ...statusTemplate(order) });
  return res.json(order);
}

export async function listUsers(req, res) {
  const { search = '', page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const filter = {};
  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-verifyTokenHash -verifyTokenExpires -resetTokenHash -resetTokenExpires')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    User.countDocuments(filter),
  ]);

  return res.json({
    users,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
}

export async function getUserDetails(req, res) {
  const user = await User.findById(req.params.id)
    .select('-verifyTokenHash -verifyTokenExpires -resetTokenHash -resetTokenExpires')
    .lean();

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  const orders = await Order.find({ user: user._id })
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ user, orders });
}

export async function toggleUserStatus(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Cannot deactivate an admin account' });
  }

  if (typeof req.body?.isActive === 'boolean') {
    user.isActive = req.body.isActive;
  } else {
    user.isActive = !user.isActive;
  }
  await user.save();

  return res.json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    isVerified: user.isVerified,
  });
}

export async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (user.role === 'admin') {
    return res.status(400).json({ message: 'Cannot delete an admin account' });
  }

  await user.deleteOne();
  return res.json({ message: 'User deleted' });
}
