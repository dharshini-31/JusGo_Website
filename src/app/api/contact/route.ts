import nodemailer from "nodemailer";
import { CONTACT_EMAIL } from "@/lib/contact";

export const runtime = "nodejs";

const TO_EMAIL = process.env.CONTACT_TO_EMAIL || CONTACT_EMAIL;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(request: Request) {
  let data: { name?: unknown; email?: unknown; message?: unknown };
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof data.name === "string" ? data.name.trim().slice(0, 200) : "";
  const email = typeof data.email === "string" ? data.email.trim().slice(0, 200) : "";
  const message = typeof data.message === "string" ? data.message.trim().slice(0, 5000) : "";

  if (!name || !EMAIL_PATTERN.test(email) || message.length < 10) {
    return Response.json({ error: "Please fill in all fields correctly." }, { status: 400 });
  }

  const user = process.env.GMAIL_USER;
  // Google shows app passwords in groups of four ("abcd efgh ..."); the spaces are not part of the password.
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) {
    console.error("Contact form: GMAIL_USER / GMAIL_APP_PASSWORD are not set.");
    return Response.json({ error: "Email service is not configured." }, { status: 500 });
  }

  const transporter = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });

  try {
    await transporter.sendMail({
      from: `"JusGo Website" <${user}>`,
      to: TO_EMAIL,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
      subject: `New message from ${name} (JusGo website)`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p>
<p><strong>Email:</strong> ${escapeHtml(email)}</p>
<p><strong>Message:</strong></p>
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });
  } catch (error) {
    console.error("Contact form: failed to send email", error);
    return Response.json({ error: "Could not send your message. Please try again." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
