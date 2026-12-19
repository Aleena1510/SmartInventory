import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-vitest';
process.env.MONGO_URI = '';

import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedDatabase } from '../src/seed/seed.js';
import User from '../src/models/User.js';
import Product from '../src/models/Product.js';
import Category from '../src/models/Category.js';
import { getRecentEmailLogs } from '../src/utils/sendEmail.js';

const sha256 = (v) => crypto.createHash('sha256').update(v).digest('hex');

describe('SmartStock API & Security Tests', () => {
  let adminAgent;
  let userAgent;
  let otherUserAgent;
  let seededProduct;
  let seededCategory;
  let normalUser;

  beforeAll(async () => {
    await connectDB();
    await seedDatabase();

    adminAgent = request.agent(app);
    userAgent = request.agent(app);
    otherUserAgent = request.agent(app);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@smartstock.local';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
    const res = await adminAgent
      .post('/api/auth/login')
      .send({ email: adminEmail, password: adminPassword });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');

    seededCategory = await Category.create({
      name: 'Test Electronics',
      description: 'Category for automated API tests',
    });
    seededProduct = await Product.create({
      name: 'Test Wireless Hub',
      description: 'Product for automated API tests',
      price: 99,
      quantity: 10,
      category: seededCategory._id,
      image: { url: '/uploads/test-hub.svg', publicId: 'seed:test-hub.svg' },
    });
  });

  afterAll(async () => {
    await disconnectDB();
  });

  it('prevents role escalation on register and blocks unverified login', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Tester',
      email: 'alice@test.local',
      password: 'Password123!',
      role: 'admin',
    });
    expect(regRes.status).toBe(201);

    normalUser = await User.findOne({ email: 'alice@test.local' });
    expect(normalUser.role).toBe('user');
    expect(normalUser.isVerified).toBe(false);

    // Unverified login must fail
    const loginUnverified = await userAgent
      .post('/api/auth/login')
      .send({ email: 'alice@test.local', password: 'Password123!' });
    expect(loginUnverified.status).toBe(403);
  });

  it('verifies email once and rejects reused or expired tokens', async () => {
    const rawToken = 'valid-verify-token-123';
    normalUser.verifyTokenHash = sha256(rawToken);
    normalUser.verifyTokenExpires = new Date(Date.now() + 60_000);
    await normalUser.save();

    const ok = await request(app).post(`/api/auth/verify/${rawToken}`);
    expect(ok.status).toBe(200);

    // Reused token must fail
    const reused = await request(app).post(`/api/auth/verify/${rawToken}`);
    expect(reused.status).toBe(400);

    // Expired token must fail
    const expiredRaw = 'expired-token-456';
    normalUser.verifyTokenHash = sha256(expiredRaw);
    normalUser.verifyTokenExpires = new Date(Date.now() - 10_000);
    await normalUser.save();
    const expired = await request(app).post(`/api/auth/verify/${expiredRaw}`);
    expect(expired.status).toBe(400);

    // Verified login succeeds
    const loginRes = await userAgent
      .post('/api/auth/login')
      .send({ email: 'alice@test.local', password: 'Password123!' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.role).toBe('user');
  });

  it('blocks normal users from all admin endpoints with 403', async () => {
    const endpoints = [
      ['get', '/api/admin/stats'],
      ['get', '/api/admin/orders'],
      ['get', '/api/admin/users'],
      ['post', '/api/categories'],
      ['delete', `/api/products/${seededProduct._id}`],
    ];
    for (const [method, url] of endpoints) {
      const res = await userAgent[method](url);
      expect(res.status).toBe(403);
    }
  });

  it('rejects non-image and oversized uploads', async () => {
    const nonImg = await adminAgent
      .post('/api/products')
      .field('name', 'Bad File Product')
      .field('description', 'Should fail')
      .field('price', '10')
      .field('quantity', '5')
      .field('category', String(seededCategory._id))
      .attach('image', Buffer.from('not an image'), {
        filename: 'test.txt',
        contentType: 'text/plain',
      });
    expect(nonImg.status).toBe(400);

    const bigBuffer = Buffer.alloc(2 * 1024 * 1024 + 1024, 0);
    const oversized = await adminAgent
      .post('/api/products')
      .field('name', 'Big File Product')
      .field('description', 'Should fail')
      .field('price', '10')
      .field('quantity', '5')
      .field('category', String(seededCategory._id))
      .attach('image', bigBuffer, {
        filename: 'huge.png',
        contentType: 'image/png',
      });
    expect(oversized.status).toBe(400);
  });

  it('blocks deleting a category that has products', async () => {
    const res = await adminAgent.delete(`/api/categories/${seededCategory._id}`);
    expect(res.status).toBe(409);
  });

  it('enforces server-side totals, atomic stock control, and order isolation', async () => {
    // Create a second verified user
    await request(app).post('/api/auth/register').send({
      name: 'Bob Buyer',
      email: 'bob@test.local',
      password: 'Password123!',
    });
    const bob = await User.findOne({ email: 'bob@test.local' });
    bob.isVerified = true;
    await bob.save();
    await otherUserAgent
      .post('/api/auth/login')
      .send({ email: 'bob@test.local', password: 'Password123!' });

    // Set product stock to 1 for concurrency + over-order test
    await Product.updateOne({ _id: seededProduct._id }, { $set: { quantity: 1 } });

    // Ordering without country code or non-10-digit phone must fail with 400
    const badPhone1 = await userAgent.post('/api/orders').send({
      items: [{ productId: String(seededProduct._id), quantity: 1 }],
      shippingAddress: '123 Main St',
      phone: '03001234567',
    });
    expect(badPhone1.status).toBe(400);

    const badPhone2 = await userAgent.post('/api/orders').send({
      items: [{ productId: String(seededProduct._id), quantity: 1 }],
      shippingAddress: '123 Main St',
      phone: '+92 300123',
    });
    expect(badPhone2.status).toBe(400);

    // Ordering more than stock fails and leaves stock = 1
    const overOrder = await userAgent.post('/api/orders').send({
      items: [{ productId: String(seededProduct._id), quantity: 3 }],
      shippingAddress: '123 Main St',
      phone: '+1 5550101234',
    });
    expect(overOrder.status).toBe(409);
    const afterOver = await Product.findById(seededProduct._id);
    expect(afterOver.quantity).toBe(1);

    // Two simultaneous orders for the last item: only one succeeds
    const [r1, r2] = await Promise.all([
      userAgent.post('/api/orders').send({
        items: [{ productId: String(seededProduct._id), quantity: 1 }],
        shippingAddress: '123 Main St',
        phone: '+1 5550101234',
        total: 0.01, // Client-supplied total must be ignored
      }),
      otherUserAgent.post('/api/orders').send({
        items: [{ productId: String(seededProduct._id), quantity: 1 }],
        shippingAddress: '456 Oak Ave',
        phone: '+1 5550202345',
      }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const winningOrder = r1.status === 201 ? r1.body : r2.body;
    const losingAgent = r1.status === 201 ? otherUserAgent : userAgent;
    expect(winningOrder.total).toBe(seededProduct.price);

    // Another user cannot open someone else's order
    const forbiddenOrder = await losingAgent.get(`/api/orders/${winningOrder._id}`);
    expect(forbiddenOrder.status).toBe(403);

    // Cancelling restores stock once; second cancel is rejected
    const cancel1 = await adminAgent
      .patch(`/api/admin/orders/${winningOrder._id}/status`)
      .send({ status: 'Cancelled' });
    expect(cancel1.status).toBe(200);
    expect(cancel1.body.status).toBe('Cancelled');

    const restored = await Product.findById(seededProduct._id);
    expect(restored.quantity).toBe(1);

    const cancel2 = await adminAgent
      .patch(`/api/admin/orders/${winningOrder._id}/status`)
      .send({ status: 'Cancelled' });
    expect(cancel2.status).toBe(400);
  });

  it('rejects deactivated users immediately and triggers forgot/reset password emails', async () => {
    // Forgot & reset password flow
    const fp = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'alice@test.local' });
    expect(fp.status).toBe(200);

    const rawReset = 'reset-tok-789';
    await User.updateOne(
      { email: 'alice@test.local' },
      {
        resetTokenHash: sha256(rawReset),
        resetTokenExpires: new Date(Date.now() + 60_000),
      }
    );

    const rp = await request(app)
      .post(`/api/auth/reset-password/${rawReset}`)
      .send({ password: 'NewPassword123!' });
    expect(rp.status).toBe(200);

    // Reused reset link rejected
    const rpReuse = await request(app)
      .post(`/api/auth/reset-password/${rawReset}`)
      .send({ password: 'NewPassword123!' });
    expect(rpReuse.status).toBe(400);

    // Old userAgent cookie issued before passwordChangedAt must now be rejected
    const stale = await userAgent.get('/api/users/me');
    expect(stale.status).toBe(401);

    // Log in with new password
    const relogin = await userAgent
      .post('/api/auth/login')
      .send({ email: 'alice@test.local', password: 'NewPassword123!' });
    expect(relogin.status).toBe(200);

    // Deactivate Alice
    const deact = await adminAgent.patch(`/api/admin/users/${normalUser._id}/status`);
    expect(deact.status).toBe(200);
    expect(deact.body.isActive).toBe(false);

    // Deactivated user is rejected immediately on next request
    const blocked = await userAgent.get('/api/users/me');
    expect(blocked.status).toBe(401);

    // Verify all 6 email event subjects were logged
    const subjects = getRecentEmailLogs().map((e) => e.subject);
    expect(subjects.some((s) => s.includes('Verify your SmartStock account'))).toBe(true);
    expect(subjects.some((s) => s.includes('verified'))).toBe(true);
    expect(subjects.some((s) => s.includes('Reset your SmartStock password'))).toBe(true);
    expect(subjects.some((s) => s.includes('password was changed'))).toBe(true);
    expect(subjects.some((s) => s.includes('Order Confirmed'))).toBe(true);
    expect(subjects.some((s) => s.includes('is now Cancelled'))).toBe(true);
  });
});
