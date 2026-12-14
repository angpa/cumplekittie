import nodemailer from 'nodemailer';
import { getAvatarLabel } from './avatars';

export const DEFAULT_NOTIFY_RECIPIENTS = [
  'fanabellaf@gmail.com',
  'pangarano@gmail.com',
] as const;

export interface GuestNotificationPayload {
  name: string;
  song?: string | null;
  drink?: string | null;
  avatar?: string | null;
  confirmedAt?: Date;
}

export interface NotifyResult {
  sent: boolean;
  provider?: 'resend' | 'smtp';
  reason?: 'not_configured' | 'error';
}

function getRecipients(): string[] {
  const raw = process.env.NOTIFY_EMAILS;
  if (raw) {
    const parsed = raw
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
  }
  return [...DEFAULT_NOTIFY_RECIPIENTS];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildEmailContent(payload: GuestNotificationPayload) {
  const confirmedAt = payload.confirmedAt ?? new Date();
  const formattedDate = confirmedAt.toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const cleanSong = payload.song?.trim() || null;
  const cleanDrink = payload.drink?.trim() || null;
  const cleanAvatar = payload.avatar ? getAvatarLabel(payload.avatar) : null;

  const subject = `Nueva confirmación: ${payload.name} — Cumple de Anabella 2026`;

  const textLines = [
    '¡Hay una nueva confirmación para el Cumple de Anabella 2026!',
    '',
    `Invitado/a: ${payload.name}`,
    ...(cleanAvatar ? [`Avatar en la isla: ${cleanAvatar}`] : []),
    ...(cleanSong ? [`Canción sugerida: ${cleanSong}`] : []),
    ...(cleanDrink ? [`Bebida: ${cleanDrink}`] : []),
    `Fecha y hora (AR): ${formattedDate}`,
    '',
    'Evento: 19 de Diciembre · 22hs · Av. Santa Fe 2982',
  ];

  const optionalRows = [
    cleanAvatar
      ? `<tr><td style="padding:8px 12px;color:#b89eb0;font-size:13px;">Avatar</td><td style="padding:8px 12px;color:#fff3eb;font-size:14px;">${escapeHtml(cleanAvatar)}</td></tr>`
      : '',
    cleanSong
      ? `<tr><td style="padding:8px 12px;color:#b89eb0;font-size:13px;">Canción</td><td style="padding:8px 12px;color:#fff3eb;font-size:14px;">${escapeHtml(cleanSong)}</td></tr>`
      : '',
    cleanDrink
      ? `<tr><td style="padding:8px 12px;color:#b89eb0;font-size:13px;">Bebida</td><td style="padding:8px 12px;color:#fff3eb;font-size:14px;">${escapeHtml(cleanDrink)}</td></tr>`
      : '',
  ].join('');

  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;background:#1c1120;color:#fff3eb;padding:28px;border-radius:16px;max-width:520px;margin:0 auto;border:1px solid rgba(255,159,201,0.28);">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#ff9fc9;">
        Cumple de Anabella 2026
      </p>
      <h2 style="margin:0 0 18px;font-size:22px;font-weight:600;color:#fff3eb;">
        Nueva confirmación de invitado
      </h2>
      <table style="width:100%;border-collapse:collapse;background:rgba(255,255,255,0.05);border-radius:12px;overflow:hidden;">
        <tr>
          <td style="padding:10px 12px;color:#b89eb0;font-size:13px;">Nombre</td>
          <td style="padding:10px 12px;color:#fff3eb;font-size:15px;font-weight:600;">${escapeHtml(payload.name)}</td>
        </tr>
        ${optionalRows}
        <tr>
          <td style="padding:10px 12px;color:#b89eb0;font-size:13px;">Confirmado</td>
          <td style="padding:10px 12px;color:#e7d3dc;font-size:13px;">${escapeHtml(formattedDate)}</td>
        </tr>
      </table>
      <p style="margin:18px 0 0;font-size:12px;color:#b89eb0;">
        19 de Diciembre · 22hs · Av. Santa Fe 2982
      </p>
    </div>
  `.trim();

  return {
    subject,
    text: textLines.join('\n'),
    html,
  };
}

export async function notifyGuestConfirmation(
  payload: GuestNotificationPayload
): Promise<NotifyResult> {
  const recipients = getRecipients();
  const { subject, text, html } = buildEmailContent(payload);

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const from =
        process.env.EMAIL_FROM?.trim() ||
        'Cumple de Anabella <onboarding@resend.dev>';

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: recipients,
          subject,
          text,
          html,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('Resend notification error:', response.status, errorBody);
        return { sent: false, provider: 'resend', reason: 'error' };
      }

      return { sent: true, provider: 'resend' };
    } catch (error) {
      console.error('Resend notification exception:', error);
      return { sent: false, provider: 'resend', reason: 'error' };
    }
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpUser && smtpPass) {
    try {
      const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
      const port = Number(process.env.SMTP_PORT || '465');
      const secure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === 'true'
          : port === 465;

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const from =
        process.env.EMAIL_FROM?.trim() || `Cumple de Anabella <${smtpUser}>`;

      await transporter.sendMail({
        from,
        to: recipients.join(', '),
        subject,
        text,
        html,
      });

      return { sent: true, provider: 'smtp' };
    } catch (error) {
      console.error('SMTP notification error:', error);
      return { sent: false, provider: 'smtp', reason: 'error' };
    }
  }

  console.warn(
    'Email notification skipped: set RESEND_API_KEY or SMTP_USER + SMTP_PASS to notify',
    recipients.join(', ')
  );
  return { sent: false, reason: 'not_configured' };
}
