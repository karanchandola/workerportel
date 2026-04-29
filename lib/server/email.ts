import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const EMAIL_FROM = process.env.EMAIL_FROM || `no-reply@${process.env.NEXT_PUBLIC_APP_DOMAIN || "example.com"}`;
const EMAIL_ENABLED = process.env.EMAIL_ENABLED !== "false";

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!EMAIL_ENABLED) return null;
  if (!SMTP_HOST || !SMTP_PORT) return null;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });
  return transporter;
}

export async function sendEmail(to: string, subject: string, html: string, text?: string) {
  if (!EMAIL_ENABLED) return false;
  const t = getTransporter();
  if (!t) return false;
  const info = await t.sendMail({
    from: EMAIL_FROM,
    to,
    subject,
    text: text || html.replace(/<[^>]+>/g, " "),
    html,
  });
  return !!info;
}

export default sendEmail;
