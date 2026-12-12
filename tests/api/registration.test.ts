import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const EVENT_1 = "44444444-4444-4444-8444-444444444444";

const dialect = new PgDialect();
const selectQueue: unknown[][] = [];
const insertQueue: unknown[][] = [];
const insertPayloads: Array<Record<string, unknown>> = [];
const whereQueries: Array<{ sql: string; params: unknown[] }> = [];
const lockStrengths: string[] = [];

const mockSendTicketEmail = vi.fn();
const mockConsumeRateLimit = vi.fn();

function makeExecutor() {
  const exec = {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn((cond: unknown) => {
          if (cond) whereQueries.push(dialect.sqlToQuery(cond as never));
          const rows = selectQueue.shift() ?? [];
          return Object.assign(Promise.resolve(rows), {
            limit: vi.fn(() =>
              Object.assign(Promise.resolve(rows), {
                for: vi.fn((strength: string) => {
                  lockStrengths.push(strength);
                  return Promise.resolve(rows);
                }),
              }),
            ),
          });
        }),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn((vals: Record<string, unknown>) => {
        insertPayloads.push(vals);
        const rows = insertQueue.shift() ?? [];
        return { returning: vi.fn(async () => rows) };
      }),
    })),
    transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(exec)),
  };
  return exec;
}

const mockDb = makeExecutor();

vi.mock("@/server/db", async () => {
  const schema = await vi.importActual<typeof import("@/server/db/schema")>(
    "@/server/db/schema",
  );
  return {
    ...schema,
    db: mockDb,
    isPgUniqueViolation: () => false,
  };
});

vi.mock("@/lib/email/mailer", () => ({
  isEmailConfigured: () => true,
  sendTicketEmail: mockSendTicketEmail,
}));

// The limiter is its own DB table; these tests cover registration, not counting.
vi.mock("@/server/services/rate-limit", () => ({
  clientIdentifier: () => "203.0.113.7",
  consumeRateLimit: mockConsumeRateLimit,
}));

const { registerAttendee, getTicketByToken } = await import(
  "@/server/services/registration"
);
const { ConflictError, NotFoundError } = await import("@/server/services/errors");
const registerRouteModule = await import("@/app/api/e/[slug]/register/route");
const ticketRouteModule = await import("@/app/api/t/[token]/route");

type RouteHandler = (
  req: Request,
  ctx: { params: Promise<Record<string, string>> },
) => Promise<Response>;

const registerRoute = registerRouteModule.POST as unknown as RouteHandler;
const ticketRoute = ticketRouteModule.GET as unknown as RouteHandler;

const eventRow = (overrides: Record<string, unknown> = {}) => ({
  id: EVENT_1,
  orgId: ORG_A,
  name: "Cairo Summit",
  slug: "cairo-summit-abc123",
  description: null,
  location: "Cairo",
  startsAt: new Date("2026-03-01T09:00:00.000Z"),
  endsAt: null,
  capacity: 100,
  registrationOpen: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

const ticketRow = (overrides: Record<string, unknown> = {}) => ({
  id: "66666666-6666-4666-8666-666666666666",
  orgId: ORG_A,
  eventId: EVENT_1,
  ticketTypeId: null,
  attendeeName: "Sara Adel",
  email: "sara@example.com",
  phone: "01000000000",
  token: "a".repeat(64),
  status: "outside",
  createdAt: new Date(),
  ...overrides,
});

const attendee = {
  name: "Sara Adel",
  email: "Sara@Example.com",
  phone: "01000000000",
};

const jsonRequest = (url: string, body?: unknown) =>
  new Request(url, {
    method: body === undefined ? "GET" : "POST",
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

beforeEach(() => {
  selectQueue.length = 0;
  insertQueue.length = 0;
  insertPayloads.length = 0;
  whereQueries.length = 0;
  lockStrengths.length = 0;
  mockSendTicketEmail.mockReset();
  mockConsumeRateLimit.mockReset();
  mockConsumeRateLimit.mockResolvedValue({
    allowed: true,
    hits: 1,
    limit: 10,
    retryAfterSeconds: 0,
  });
});

describe("registerAttendee", () => {
  it("locks the event row before counting seats so capacity cannot oversell", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 0 }]);
    insertQueue.push([ticketRow()]);

    await registerAttendee("cairo-summit-abc123", attendee);

    expect(lockStrengths).toEqual(["update"]);
  });

  it("stamps org_id from the event and creates an outside ticket with an opaque token", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 0 }]);
    insertQueue.push([ticketRow()]);

    await registerAttendee("cairo-summit-abc123", attendee);

    expect(insertPayloads).toHaveLength(1);
    expect(insertPayloads[0]).toMatchObject({
      orgId: ORG_A,
      eventId: EVENT_1,
      email: "sara@example.com",
      status: "outside",
    });
    expect(String(insertPayloads[0].token)).toMatch(/^[a-f0-9]{64}$/);
  });

  it("returns the existing ticket instead of inserting when the email already registered", async () => {
    const existing = ticketRow();
    selectQueue.push([eventRow()], [existing]);

    const result = await registerAttendee("cairo-summit-abc123", attendee);

    expect(result.alreadyRegistered).toBe(true);
    expect(result.ticket).toEqual(existing);
    expect(insertPayloads).toHaveLength(0);
  });

  it("rejects registration once the event is fully booked", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 100 }]);

    await expect(
      registerAttendee("cairo-summit-abc123", attendee),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(insertPayloads).toHaveLength(0);
  });

  it("rejects registration when registration is closed", async () => {
    selectQueue.push([eventRow({ registrationOpen: false })], []);

    await expect(
      registerAttendee("cairo-summit-abc123", attendee),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("ignores cancelled tickets when counting seats", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 0 }]);
    insertQueue.push([ticketRow()]);

    await registerAttendee("cairo-summit-abc123", attendee);

    const countQuery = whereQueries.find((q) => q.sql.includes("<>"));
    expect(countQuery).toBeDefined();
    expect(countQuery?.params).toContain("cancelled");
  });

  it("throws NotFoundError for an unknown event slug", async () => {
    selectQueue.push([]);

    await expect(
      registerAttendee("missing-event", attendee),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("getTicketByToken", () => {
  it("returns the ticket with its event and scopes the event lookup by org", async () => {
    selectQueue.push([ticketRow()], [eventRow()]);

    const result = await getTicketByToken("a".repeat(64));

    expect(result.ticket.orgId).toBe(ORG_A);
    expect(result.event.id).toBe(EVENT_1);
    expect(whereQueries[1].params).toContain(ORG_A);
  });

  it("throws NotFoundError when no ticket carries the token", async () => {
    selectQueue.push([]);

    await expect(getTicketByToken("b".repeat(64))).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe("POST /api/e/:slug/register", () => {
  it("creates the registration and emails the ticket link", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 0 }]);
    insertQueue.push([ticketRow()]);
    mockSendTicketEmail.mockResolvedValue({ messageId: "1" });

    const response = await registerRoute(
      jsonRequest("http://localhost/api/e/cairo-summit-abc123/register", attendee),
      { params: Promise.resolve({ slug: "cairo-summit-abc123" }) },
    );

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.emailSent).toBe(true);
    expect(body.ticketUrl).toContain(`/t/${"a".repeat(64)}`);
    expect(mockSendTicketEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: "sara@example.com" }),
    );
  });

  it("still succeeds when the ticket email fails", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 0 }]);
    insertQueue.push([ticketRow()]);
    mockSendTicketEmail.mockRejectedValue(new Error("SMTP down"));

    const response = await registerRoute(
      jsonRequest("http://localhost/api/e/cairo-summit-abc123/register", attendee),
      { params: Promise.resolve({ slug: "cairo-summit-abc123" }) },
    );

    expect(response.status).toBe(201);
    expect((await response.json()).emailSent).toBe(false);
    expect(insertPayloads).toHaveLength(1);
  });

  it("rejects an incomplete registration payload", async () => {
    const response = await registerRoute(
      jsonRequest("http://localhost/api/e/cairo-summit-abc123/register", {
        name: "S",
        email: "not-an-email",
      }),
      { params: Promise.resolve({ slug: "cairo-summit-abc123" }) },
    );

    expect(response.status).toBe(400);
    expect(insertPayloads).toHaveLength(0);
  });

  it("returns 409 when the event is fully booked", async () => {
    selectQueue.push([eventRow()], [], [eventRow()], [{ total: 100 }]);

    const response = await registerRoute(
      jsonRequest("http://localhost/api/e/cairo-summit-abc123/register", attendee),
      { params: Promise.resolve({ slug: "cairo-summit-abc123" }) },
    );

    expect(response.status).toBe(409);
  });

  it("returns 429 and never touches the database when the visitor is over the limit", async () => {
    mockConsumeRateLimit.mockResolvedValue({
      allowed: false,
      hits: 11,
      limit: 10,
      retryAfterSeconds: 42,
    });

    const response = await registerRoute(
      jsonRequest("http://localhost/api/e/cairo-summit-abc123/register", attendee),
      { params: Promise.resolve({ slug: "cairo-summit-abc123" }) },
    );

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("42");
    expect(selectQueue).toHaveLength(0);
    expect(insertPayloads).toHaveLength(0);
  });
});

describe("GET /api/t/:token", () => {
  it("rejects a malformed token without touching the database", async () => {
    const response = await ticketRoute(
      jsonRequest("http://localhost/api/t/not-a-token"),
      { params: Promise.resolve({ token: "not-a-token" }) },
    );

    expect(response.status).toBe(400);
    expect(selectQueue).toHaveLength(0);
  });

  it("returns the ticket with its event details", async () => {
    selectQueue.push([ticketRow()], [eventRow()]);

    const response = await ticketRoute(
      jsonRequest(`http://localhost/api/t/${"a".repeat(64)}`),
      { params: Promise.resolve({ token: "a".repeat(64) }) },
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.ticket.attendeeName).toBe("Sara Adel");
    expect(body.event.name).toBe("Cairo Summit");
  });

  it("returns 404 for an unknown token", async () => {
    selectQueue.push([]);

    const response = await ticketRoute(
      jsonRequest(`http://localhost/api/t/${"c".repeat(64)}`),
      { params: Promise.resolve({ token: "c".repeat(64) }) },
    );

    expect(response.status).toBe(404);
  });
});
