import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 587),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

interface SendTicketEmailInput {
  to: string;
  attendeeName: string;
  eventName: string;
  ticketUrl: string;
}

export async function sendTicketEmail({
  to,
  attendeeName,
  eventName,
  ticketUrl,
}: SendTicketEmailInput) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    throw new Error("Email configuration is missing.");
  }

  return transporter.sendMail({
    from: `"Events Team" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Your ticket for ${eventName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>Hello ${attendeeName},</h2>
        <p>Your registration for <strong>${eventName}</strong> is confirmed!</p>
        <p>You can view and download your ticket using the link below:</p>
        <a href="${ticketUrl}" style="display:inline-block;padding:12px 20px;background:#7c3aed;color:white;text-decoration:none;border-radius:8px;">
          View My Ticket
        </a>
        <p>Thank you for registering!</p>
        <p>Events Team</p>
      </div>
    `,
  });
}
