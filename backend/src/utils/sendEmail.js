import nodemailer from 'nodemailer';

let transporterPromise = null;
let usingEthereal = false;
const recentEmailLogs = [];

function hasSmtpConfig() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      if (hasSmtpConfig()) {
        usingEthereal = false;
        let host = process.env.SMTP_HOST.trim();
        if (host.includes('@')) {
          const domain = host.split('@')[1].toLowerCase();
          host = domain === 'gmail.com' ? 'smtp.gmail.com' : `smtp.${domain}`;
        } else if (host.toLowerCase() === 'gmail.com') {
          host = 'smtp.gmail.com';
        }
        return nodemailer.createTransport({
          host,
          port: Number(process.env.SMTP_PORT || 587),
          secure: process.env.SMTP_PORT === '465',
          auth: {
            user: process.env.SMTP_USER.trim(),
            pass: process.env.SMTP_PASS.trim(),
          },
        });
      }

      if (process.env.NODE_ENV === 'test') {
        usingEthereal = false;
        return nodemailer.createTransport({ jsonTransport: true });
      }

      usingEthereal = true;
      const testAccount = await nodemailer.createTestAccount();
      console.log(
        `SMTP not configured — using Ethereal test account (${testAccount.user})`
      );
      return nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    })();
  }
  return transporterPromise;
}

export async function sendEmail({ to, subject, html }) {
  try {
    const transporter = await getTransporter();
    const from = process.env.MAIL_FROM || 'SmartStock <noreply@smartstock.local>';
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    const previewUrl = usingEthereal ? nodemailer.getTestMessageUrl(info) : null;
    if (previewUrl) {
      console.log(`[Email Preview] ${subject} -> ${to}: ${previewUrl}`);
    }
    recentEmailLogs.push({
      to,
      subject,
      previewUrl,
      sentAt: new Date().toISOString(),
    });
    if (recentEmailLogs.length > 50) recentEmailLogs.shift();
    return { ok: true, previewUrl };
  } catch (err) {
    // A mail failure must not undo a saved user or order
    console.error('Email failed:', err.message);
    return { ok: false, error: err.message };
  }
}

export function getRecentEmailLogs() {
  return [...recentEmailLogs];
}
