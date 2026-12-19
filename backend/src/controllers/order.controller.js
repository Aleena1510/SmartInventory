import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { sendEmail } from '../utils/sendEmail.js';
import { orderTemplate } from '../utils/emailTemplates.js';

export async function placeOrder(req, res) {
  const { items, shippingAddress, phone } = req.body;

  // Consolidate duplicate product IDs in the cart payload
  const mergedMap = new Map();
  for (const item of items) {
    const id = String(item.productId);
    mergedMap.set(id, (mergedMap.get(id) || 0) + Number(item.quantity));
  }
  const normalizedItems = Array.from(mergedMap.entries()).map(
    ([productId, quantity]) => ({ productId, quantity })
  );

  let order;
  await mongoose.connection.transaction(async (session) => {
    const lines = [];
    let total = 0;

    for (const { productId, quantity } of normalizedItems) {
      // Atomic check + stock decrement inside the transaction
      const p = await Product.findOneAndUpdate(
        { _id: productId, quantity: { $gte: quantity } },
        { $inc: { quantity: -quantity } },
        { new: true, session }
      );

      if (!p) {
        const err = new Error('A product is out of stock or unavailable');
        err.status = 409;
        throw err; // Rolls back every change
      }

      lines.push({
        product: p._id,
        name: p.name,
        price: p.price,
        quantity,
      });
      total += p.price * quantity; // Price comes from DB, never the client
    }

    total = Math.round(total * 100) / 100;

    [order] = await Order.create(
      [
        {
          user: req.user._id,
          customer: { name: req.user.name, email: req.user.email },
          items: lines,
          total,
          shippingAddress: shippingAddress.trim(),
          phone: phone.trim(),
          status: 'Pending',
          statusHistory: [{ status: 'Pending', date: new Date() }],
        },
      ],
      { session }
    );
  });

  await sendEmail({ to: req.user.email, ...orderTemplate(order) });
  return res.status(201).json(order);
}

export async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .lean();
  return res.json(orders);
}

export async function getOrderById(req, res) {
  const order = await Order.findById(req.params.id).lean();
  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  if (
    req.user.role !== 'admin' &&
    String(order.user) !== String(req.user._id)
  ) {
    return res.status(403).json({ message: 'Not authorized to view this order' });
  }

  return res.json(order);
}
