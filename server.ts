import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DEFAULT_RECIPIENT = 'bozo.vugrinec@siol.net';

// Simple in-memory rate limiter per IP (max 8 requests per 10 minutes)
const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  // Periodic pruning
  if (rateBuckets.size > 500) {
    for (const [key, list] of rateBuckets.entries()) {
      const alive = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (alive.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, alive);
    }
  }
  return false;
}

function stripHeaderNewlines(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validateEmail(email: string): boolean {
  return email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendViaSmtp(payload: {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  if (!host || !user || !pass) return false;

  const port = Number(process.env.SMTP_PORT) || 587;
  const from = stripHeaderNewlines(process.env.SMTP_FROM || user);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });

  await transporter.sendMail({
    from: `"Infra Viva Spletna Stran" <${from}>`,
    to: payload.to,
    replyTo: payload.replyTo,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  });
  return true;
}

async function sendViaResend(payload: {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return false;

  const from = stripHeaderNewlines(process.env.RESEND_FROM || 'Infra Viva <onboarding@resend.dev>');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      reply_to: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend API responded with status ${res.status}`);
  }
  return true;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Lightweight security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Working inquiry submission route -> always routes to server-pinned recipient
  app.post('/api/inquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Preveč poslanih sporočil v kratkem času. Prosimo, poskusite znova čez nekaj minut.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
    if (honeypot.length > 0) {
      // Bot trapped silently
      res.json({ ok: true, delivered: true });
      return;
    }

    const name = typeof body.name === 'string' ? stripHeaderNewlines(body.name).slice(0, 120) : '';
    const email = typeof body.email === 'string' ? stripHeaderNewlines(body.email).slice(0, 160) : '';
    const phone = typeof body.phone === 'string' ? stripHeaderNewlines(body.phone).slice(0, 60) : '';
    const product =
      typeof body.product === 'string'
        ? stripHeaderNewlines(body.product).slice(0, 160)
        : 'Splošno povpraševanje';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Prosimo, vnesite vaše ime in priimek.' });
      return;
    }

    if (!validateEmail(email)) {
      res.status(400).json({ ok: false, error: 'Prosimo, vnesite veljaven e-poštni naslov.' });
      return;
    }

    if (phone && !/^[+\d\s()/-]{6,}$/.test(phone)) {
      res.status(400).json({ ok: false, error: 'Prosimo, preverite obliko telefonske številke.' });
      return;
    }

    // Recipient is strictly controlled by server configuration (never client input)
    const recipient = validateEmail(process.env.INQUIRY_TO_EMAIL || '')
      ? (process.env.INQUIRY_TO_EMAIL as string)
      : DEFAULT_RECIPIENT;

    const subject = stripHeaderNewlines(`Povpraševanje Infra Viva: ${product}`);
    const timestamp = new Date().toLocaleString('sl-SI', { timeZone: 'Europe/Ljubljana' });

    const text = [
      'Novo povpraševanje s spletne strani Infra Viva',
      '----------------------------------------------',
      `Izdelek / program: ${product}`,
      `Ime in priimek: ${name}`,
      `E-pošta: ${email}`,
      `Telefon: ${phone || 'ni navedeno'}`,
      `Čas oddaje: ${timestamp}`,
      '',
      'Sporočilo:',
      message || '(brez dodatnega sporočila)',
    ].join('\n');

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1E293B; max-width: 600px; line-height: 1.55;">
        <h2 style="margin: 0 0 12px; color: #D95D39;">Novo povpraševanje — Infra Viva</h2>
        <p style="margin: 0 0 16px; color: #526071; font-size: 13px;">Oddano: ${escapeHtml(timestamp)}</p>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6; color: #526071; width: 160px;">Izdelek / program</td><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6; font-weight: 600;">${escapeHtml(product)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6; color: #526071;">Ime in priimek</td><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6; color: #526071;">E-pošta</td><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6;"><a href="mailto:${escapeHtml(email)}" style="color: #D95D39;">${escapeHtml(email)}</a></td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6; color: #526071;">Telefon</td><td style="padding: 8px 0; border-bottom: 1px solid #E6E0D6;">${escapeHtml(phone || 'ni navedeno')}</td></tr>
        </table>
        <div style="background: #FAF9F6; border: 1px solid #E6E0D6; border-radius: 10px; padding: 14px 16px;">
          <div style="font-size: 12px; color: #526071; margin-bottom: 6px;">Sporočilo</div>
          <div style="white-space: pre-wrap; font-size: 14px;">${escapeHtml(message || '(brez dodatnega sporočila)')}</div>
        </div>
      </div>
    `;

    try {
      const sentSmtp = await sendViaSmtp({ to: recipient, replyTo: email, subject, text, html });
      if (sentSmtp) {
        res.json({ ok: true, delivered: true, provider: 'smtp', recipient });
        return;
      }

      const sentResend = await sendViaResend({ to: recipient, replyTo: email, subject, text, html });
      if (sentResend) {
        res.json({ ok: true, delivered: true, provider: 'resend', recipient });
        return;
      }

      // No direct server mail credentials configured yet -> client can deliver via FormSubmit or mailto
      res.json({ ok: true, delivered: false, reason: 'not_configured', recipient });
    } catch (err) {
      console.error('Inquiry email delivery error:', err instanceof Error ? err.message : 'unknown');
      res.status(502).json({
        ok: false,
        delivered: false,
        error: 'Pošiljanje prek strežnika trenutno ni uspelo. Poskusite alternativni način spodaj.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Infra Viva server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
