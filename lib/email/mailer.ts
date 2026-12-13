import nodemailer from "nodemailer";

interface SendTicketEmailInput {
  to: string;
  attendeeName: string;
  eventName: string;
  startsAt: Date;
  location: string | null;
  ticketUrl: string;
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Attendee-supplied text ends up in the email body — escape it as HTML. */
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

function getTransporter() {
  const host = process.env.EMAIL_HOST;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error(
      "Email is not configured: EMAIL_HOST, EMAIL_USER and EMAIL_PASSWORD are required.",
    );
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === "true",
    auth: { user, pass },
  });
}

/** Gmail only accepts the authenticated address or one of its aliases. */
function fromAddress(fallbackName: string) {
  return process.env.EMAIL_FROM || `"${fallbackName}" <${process.env.EMAIL_USER}>`;
}

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASSWORD,
  );
}

export async function sendTicketEmail({
  to,
  attendeeName,
  eventName,
  startsAt,
  location,
  ticketUrl,
}: SendTicketEmailInput) {
  if (!/^https?:\/\//i.test(ticketUrl)) {
    throw new Error("Refusing to send a ticket email with a non-HTTP link.");
  }

  const safeUrl = escapeHtml(ticketUrl);
  const when = startsAt.toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: process.env.EMAIL_TIMEZONE || "Africa/Cairo",
  });

  return getTransporter().sendMail({
    from: fromAddress("Events Team"),
    to,
    subject: `Your ticket for ${eventName}`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: auto; color: #14163A;">
        <div style="background:#14163A;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
          <p style="margin:0;color:#E8B23A;font-size:13px;letter-spacing:1px;text-transform:uppercase;">Event Ticket</p>
          <h2 style="margin:6px 0 0;font-size:22px;">${escapeHtml(eventName)}</h2>
        </div>
        <div style="border:1px solid #E4E4EE;border-top:0;padding:24px;border-radius:0 0 12px 12px;background:#F7F7FB;">
          <p style="margin:0 0 12px;">Hello ${escapeHtml(attendeeName)},</p>
          <p style="margin:0 0 12px;">Your registration is confirmed.</p>
          <p style="margin:0 0 4px;"><strong>When:</strong> ${escapeHtml(when)}</p>
          ${
            location
              ? `<p style="margin:0 0 16px;"><strong>Where:</strong> ${escapeHtml(location)}</p>`
              : `<p style="margin:0 0 16px;"></p>`
          }
          <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#E8B23A;color:#14163A;text-decoration:none;border-radius:8px;font-weight:600;">
            View My Ticket
          </a>
          <p style="margin:20px 0 0;font-size:13px;color:#5A5C7A;">
            Show the QR code on your ticket at the door. If the button does not work, open this link: ${safeUrl}
          </p>
        </div>
      </div>
    `,
  });
}

interface SendContactEmailInput {
  to: string;
  name: string;
  email: string;
  message: string;
}

export async function sendContactEmail({
  to,
  name,
  email,
  message,
}: SendContactEmailInput) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");
  const subjectName = name.replace(/[\r\n]+/g, " ").slice(0, 80);

  return getTransporter().sendMail({
    from: fromAddress("Tazkara"),
    to,
    replyTo: email,
    subject: `Website contact from ${subjectName}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 600px; margin: auto; color: #14163A;">
        <div style="background:#14163A;color:#ffffff;padding:24px;border-radius:12px 12px 0 0;">
          <p style="margin:0;color:#E8B23A;font-size:13px;letter-spacing:1px;text-transform:uppercase;">Website message</p>
          <h2 style="margin:6px 0 0;font-size:22px;">${safeName}</h2>
        </div>
        <div style="border:1px solid #E4E4EE;border-top:0;padding:24px;border-radius:0 0 12px 12px;background:#F7F7FB;">
          <p style="margin:0 0 12px;font-size:14px;color:#5A5C7A;">Reply to: ${safeEmail}</p>
          <p style="margin:0;line-height:1.6;">${safeMessage}</p>
        </div>
      </div>
    `,
  });
}
