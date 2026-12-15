import nodemailer, { type Transporter } from "nodemailer";
import { getSettings } from "./auth";

export interface NotificationPayload {
  /** Defaults to the business email from admin settings. */
  to?: string;
  subject: string;
  body: string;
  replyTo?: string;
}

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter: Transporter | null = null;
function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

/**
 * Sends an email through SMTP (Gmail, Zoho, Brevo, SES, etc. — see .env.example).
 * When notifications are switched off in admin settings, or SMTP is not configured,
 * the message is logged to the server console instead. Never throws: a failed email
 * must not break a customer's enquiry.
 */
export async function sendEmail(payload: NotificationPayload) {
  const settings = await getSettings();
  const to = payload.to ?? settings.email;

  if (!settings.emailNotifications || !smtpConfigured()) {
    console.info(`[notification:not-sent] to=${to} subject=${payload.subject}\n${payload.body}`);
    return { delivered: false };
  }

  try {
    await getTransporter().sendMail({
      from: process.env.SMTP_FROM ?? `"${settings.brandName}" <${process.env.SMTP_USER}>`,
      to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.body,
    });
    return { delivered: true };
  } catch (error) {
    console.error("[notification:failed]", error);
    return { delivered: false };
  }
}
