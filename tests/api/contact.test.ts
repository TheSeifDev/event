import { beforeEach, describe, expect, it, vi } from "vitest";

const mockSendContactEmail = vi.fn();
const mockIsEmailConfigured = vi.fn();
const mockConsumeRateLimit = vi.fn();

vi.mock("@/lib/email/mailer", () => ({
  isEmailConfigured: mockIsEmailConfigured,
  sendContactEmail: mockSendContactEmail,
}));

vi.mock("@/server/services/rate-limit", () => ({
  clientIdentifier: () => "203.0.113.9",
  consumeRateLimit: mockConsumeRateLimit,
}));

const { POST } = await import("@/app/api/contact/route");

const payload = {
  name: "Layla Hassan",
  email: "layla@example.com",
  message: "We are planning a 300-person summit in Cairo and need door scanning.",
};

function contactRequest(body: unknown) {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/contact", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.stubEnv("EMAIL_HOST", "smtp.example.com");
    vi.stubEnv("EMAIL_USER", "no-reply@tazkara.test");
    vi.stubEnv("EMAIL_PASSWORD", "secret");
    vi.stubEnv("CONTACT_TO_EMAIL", "inbox@tazkara.test");

    mockConsumeRateLimit.mockReset().mockResolvedValue({
      allowed: true,
      hits: 1,
      limit: 5,
      retryAfterSeconds: 1,
    });
    mockIsEmailConfigured.mockReset().mockReturnValue(true);
    mockSendContactEmail.mockReset().mockResolvedValue(undefined);
  });

  it("sends the message and never echoes the recipient address", async () => {
    const response = await POST(contactRequest(payload));
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.message).toMatch(/message sent/i);
    expect(JSON.stringify(body)).not.toContain("inbox@tazkara.test");
    expect(mockSendContactEmail).toHaveBeenCalledTimes(1);
    expect(mockSendContactEmail).toHaveBeenCalledWith({
      to: "inbox@tazkara.test",
      name: payload.name,
      email: payload.email,
      message: payload.message,
    });
  });

  it("rejects invalid input before sending", async () => {
    const response = await POST(
      contactRequest({ ...payload, email: "not-an-email" }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("VALIDATION_ERROR");
    expect(mockSendContactEmail).not.toHaveBeenCalled();
  });

  it("rate limits repeated messages", async () => {
    mockConsumeRateLimit.mockResolvedValueOnce({
      allowed: false,
      hits: 6,
      limit: 5,
      retryAfterSeconds: 240,
    });

    const response = await POST(contactRequest(payload));
    const body = await response.json();

    expect(response.status).toBe(429);
    expect(body.code).toBe("RATE_LIMITED");
    expect(response.headers.get("Retry-After")).toBe("240");
    expect(mockSendContactEmail).not.toHaveBeenCalled();
  });

  it("returns 503 when the recipient is not configured", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "");

    const response = await POST(contactRequest(payload));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.code).toBe("CONTACT_UNAVAILABLE");
    expect(mockSendContactEmail).not.toHaveBeenCalled();
  });

  it("returns 503 when SMTP is not configured", async () => {
    mockIsEmailConfigured.mockReturnValue(false);

    const response = await POST(contactRequest(payload));
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body.code).toBe("CONTACT_UNAVAILABLE");
    expect(mockSendContactEmail).not.toHaveBeenCalled();
  });

  it("returns a generic error when sending fails", async () => {
    mockSendContactEmail.mockRejectedValue(new Error("SMTP down"));

    const response = await POST(contactRequest(payload));
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.code).toBe("EMAIL_SEND_FAILED");
    expect(JSON.stringify(body)).not.toContain("inbox@tazkara.test");
  });
});
