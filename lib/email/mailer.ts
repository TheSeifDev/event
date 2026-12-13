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

interface EmailShellInput {
  preheader: string;
  eyebrow: string;
  title: string;
  bodyHtml: string;
  footerNote: string;
}

/**
 * Table-based responsive email shell compatible with Gmail, Apple Mail, and Outlook.
 */
function renderEmailShell({
  preheader,
  eyebrow,
  title,
  bodyHtml,
  footerNote,
}: EmailShellInput): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#F2F3F8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#14163A;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${preheader}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F2F3F8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E3E4EE;box-shadow:0 12px 32px rgba(20,22,58,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#14163A;padding:28px 32px;border-bottom:3px solid #E8B23A;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="width:28px;height:28px;background-color:#E8B23A;border-radius:7px;text-align:center;vertical-align:middle;font-weight:900;font-size:15px;color:#14163A;">
                          T
                        </td>
                        <td style="padding-left:10px;font-size:15px;font-weight:700;letter-spacing:0.5px;color:#FFFFFF;">
                          Tazkara
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top:22px;">
                    <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#E8B23A;">
                      ${eyebrow}
                    </p>
                    <h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:800;color:#FFFFFF;">
                      ${title}
                    </h1>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#F7F7FB;padding:20px 32px;border-top:1px solid #E6E7F0;">
              <p style="margin:0;font-size:12px;line-height:1.5;color:#6B6E8A;">
                ${footerNote}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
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
  const safeAttendee = escapeHtml(attendeeName);
  const safeEvent = escapeHtml(eventName);
  const when = startsAt.toLocaleString("en-GB", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: process.env.EMAIL_TIMEZONE || "Africa/Cairo",
  });
  const safeWhen = escapeHtml(when);
  const safeLocation = location ? escapeHtml(location) : null;

  const bodyHtml = `
    <p style="margin:0 0 8px;font-size:16px;font-weight:600;color:#14163A;">
      Hello ${safeAttendee},
    </p>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4B4E6D;">
      Your registration is confirmed. Present your QR ticket at the door for instant check-in.
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7FB;border:1px solid #E4E5F0;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding-bottom:12px;">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A7D9B;">
                  When
                </p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#14163A;">
                  ${safeWhen}
                </p>
              </td>
            </tr>
            ${
              safeLocation
                ? `<tr>
              <td style="padding-top:12px;border-top:1px solid #E4E5F0;">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A7D9B;">
                  Where
                </p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#14163A;">
                  ${safeLocation}
                </p>
              </td>
            </tr>`
                : ""
            }
          </table>
        </td>
      </tr>
    </table>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td align="center" style="background-color:#E8B23A;border-radius:999px;">
          <a href="${safeUrl}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;color:#14163A;text-decoration:none;">
            View My QR Ticket &rarr;
          </a>
        </td>
      </tr>
    </table>

    <div style="border-top:1px dashed #D8DAE8;padding-top:18px;">
      <p style="margin:0 0 6px;font-size:12px;font-weight:600;color:#6B6E8A;">
        Button not working? Copy and open this link:
      </p>
      <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;color:#14163A;">
        <a href="${safeUrl}" style="color:#14163A;text-decoration:underline;">${safeUrl}</a>
      </p>
    </div>
  `;

  return getTransporter().sendMail({
    from: fromAddress("Tazkara"),
    to,
    subject: `Your ticket for ${eventName}`,
    text: `Hello ${attendeeName},\n\nYour registration for ${eventName} is confirmed.\nWhen: ${when}${location ? `\nWhere: ${location}` : ""}\n\nView your QR ticket: ${ticketUrl}\n\nShow the QR code at the door.`,
    html: renderEmailShell({
      preheader: `Your QR ticket for ${safeEvent} is ready.`,
      eyebrow: "Registration Confirmed",
      title: safeEvent,
      bodyHtml,
      footerNote:
        "This ticket is unique to your registration — one scan in, one scan out at the door.",
    }),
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
  const mailtoSubject = encodeURIComponent(`Re: Your message on Tazkara`);

  const bodyHtml = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F7F7FB;border:1px solid #E4E5F0;border-radius:12px;margin-bottom:24px;">
      <tr>
        <td style="padding:18px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="padding-bottom:10px;">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A7D9B;">
                  Sender
                </p>
                <p style="margin:4px 0 0;font-size:15px;font-weight:700;color:#14163A;">
                  ${safeName}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding-top:10px;border-top:1px solid #E4E5F0;">
                <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A7D9B;">
                  Reply-to Email
                </p>
                <p style="margin:4px 0 0;font-size:14px;font-weight:600;color:#14163A;">
                  <a href="mailto:${safeEmail}" style="color:#14163A;text-decoration:underline;">${safeEmail}</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A7D9B;">
      Message
    </p>
    <div style="background-color:#FFFFFF;border:1px solid #E4E5F0;border-left:4px solid #E8B23A;border-radius:10px;padding:20px;margin-bottom:24px;">
      <p style="margin:0;font-size:15px;line-height:1.7;color:#14163A;">
        ${safeMessage}
      </p>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center" style="background-color:#14163A;border-radius:999px;">
          <a href="mailto:${safeEmail}?subject=${mailtoSubject}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:700;color:#FFFFFF;text-decoration:none;">
            Reply to ${safeName} &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  return getTransporter().sendMail({
    from: fromAddress("Tazkara"),
    to,
    replyTo: email,
    subject: `Website contact from ${subjectName}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: renderEmailShell({
      preheader: `New message from ${safeName} (${safeEmail})`,
      eyebrow: "Website Contact",
      title: `Message from ${safeName}`,
      bodyHtml,
      footerNote:
        "Sent via the Tazkara contact form. Hit reply in your email client to respond directly.",
    }),
  });
}
