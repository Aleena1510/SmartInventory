export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(title, bodyHtml) {
  return `
  <div style="font-family: Lato, Arial, sans-serif; background:#EEF1F4; padding:24px; color:#2B333B;">
    <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border-radius:16px; padding:28px; border:1px solid #D9E0E8;">
      <div style="font-size:20px; font-weight:900; color:#0188CB; margin-bottom:16px;">SmartStock</div>
      <h2 style="margin:0 0 12px; font-size:18px; color:#2B333B;">${title}</h2>
      ${bodyHtml}
      <hr style="border:none; border-top:1px solid #EEF1F4; margin:24px 0 12px;" />
      <p style="font-size:12px; color:#5F6B76; margin:0;">SmartStock Inventory &amp; Order Management</p>
    </div>
  </div>`;
}

export function verifyTemplate(name, link) {
  const safeName = escapeHtml(name);
  const safeLink = escapeHtml(link);
  return {
    subject: 'Verify your SmartStock account',
    html: wrapLayout(
      'Verify your email address',
      `<p>Hi ${safeName},</p>
       <p>Thanks for registering at SmartStock. Click the button below to verify your email address (valid for 24 hours):</p>
       <p style="margin:20px 0;">
         <a href="${safeLink}" style="background:#016A9F; color:#FFFFFF; padding:12px 20px; border-radius:10px; text-decoration:none; font-weight:700; display:inline-block;">Verify Email</a>
       </p>
       <p style="font-size:12px; color:#5F6B76;">Or copy this link: ${safeLink}</p>`
    ),
  };
}

export function verifiedSuccessTemplate(name) {
  const safeName = escapeHtml(name);
  return {
    subject: 'Your SmartStock account is verified',
    html: wrapLayout(
      'Email verified successfully',
      `<p>Hi ${safeName},</p>
       <p>Your email address is now verified. You can log in and start shopping or tracking your orders.</p>`
    ),
  };
}

export function resetPasswordTemplate(name, link) {
  const safeName = escapeHtml(name);
  const safeLink = escapeHtml(link);
  return {
    subject: 'Reset your SmartStock password',
    html: wrapLayout(
      'Password reset request',
      `<p>Hi ${safeName},</p>
       <p>We received a request to reset your password. This link expires in 15 minutes:</p>
       <p style="margin:20px 0;">
         <a href="${safeLink}" style="background:#016A9F; color:#FFFFFF; padding:12px 20px; border-radius:10px; text-decoration:none; font-weight:700; display:inline-block;">Reset Password</a>
       </p>
       <p style="font-size:12px; color:#5F6B76;">If you didn't request this, you can safely ignore this email.</p>`
    ),
  };
}

export function passwordChangedTemplate(name) {
  const safeName = escapeHtml(name);
  return {
    subject: 'Your SmartStock password was changed',
    html: wrapLayout(
      'Password changed',
      `<p>Hi ${safeName},</p>
       <p>Your account password was just updated. Older sessions have been signed out automatically.</p>`
    ),
  };
}

export function orderTemplate(order) {
  const safeName = escapeHtml(order.customer?.name || 'Customer');
  const safeAddress = escapeHtml(order.shippingAddress);
  const itemsRows = (order.items || [])
    .map(
      (i) =>
        `<tr>
          <td style="padding:6px 0;">${escapeHtml(i.name)} &times; ${i.quantity}</td>
          <td style="padding:6px 0; text-align:right; font-weight:700;">$${(i.price * i.quantity).toFixed(2)}</td>
        </tr>`
    )
    .join('');

  return {
    subject: `Order Confirmed (#${String(order._id).slice(-6).toUpperCase()})`,
    html: wrapLayout(
      'Thank you for your order!',
      `<p>Hi ${safeName},</p>
       <p>Your cash-on-delivery order <strong>#${String(order._id).slice(-6).toUpperCase()}</strong> has been placed.</p>
       <table style="width:100%; border-collapse:collapse; margin:14px 0;">
         ${itemsRows}
         <tr style="border-top:1px solid #EEF1F4;">
           <td style="padding:10px 0; font-weight:700;">Total (Cash on Delivery)</td>
           <td style="padding:10px 0; text-align:right; font-weight:900; color:#016A9F;">$${Number(order.total).toFixed(2)}</td>
         </tr>
       </table>
       <p style="font-size:13px; color:#5F6B76;">Shipping to: ${safeAddress}</p>`
    ),
  };
}

export function statusTemplate(order) {
  const safeName = escapeHtml(order.customer?.name || 'Customer');
  const safeStatus = escapeHtml(order.status);
  const shortId = String(order._id).slice(-6).toUpperCase();
  return {
    subject: `Order #${shortId} is now ${safeStatus}`,
    html: wrapLayout(
      `Order Status Update: ${safeStatus}`,
      `<p>Hi ${safeName},</p>
       <p>Your order <strong>#${shortId}</strong> status has been updated to <strong>${safeStatus}</strong>.</p>
       <p>Total: <strong>$${Number(order.total).toFixed(2)}</strong></p>`
    ),
  };
}
