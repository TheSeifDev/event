import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const ORG_B = "22222222-2222-4222-8222-222222222222";
const USER_1 = "33333333-3333-4333-8333-333333333333";
const EVENT_1 = "44444444-4444-4444-8444-444444444444";

const dialect = new PgDialect();
const mockGetSession = vi.fn();
const selectQueue: unknown[][] = [];
const whereQueries: Array<{ sql: string; params: unknown[] }> = [];

function makeChain(rows: unknown[]) {
  const result = Promise.resolve(rows);
  return Object.assign(result, {
    limit: vi.fn(() => Object.assign(Promise.resolve(rows), { offset: vi.fn(async () => rows) })),
    orderBy: vi.fn(() => makeChain(rows)),
  });
}

const mockDb = {
  select: vi.fn(() => {
    const chainObj = {
      from: vi.fn(() => ({
        innerJoin: vi.fn(() => ({
          where: vi.fn((cond) => {
            if (cond) whereQueries.push(dialect.sqlToQuery(cond));
            return makeChain(selectQueue.shift() ?? []);
          }),
        })),
        where: vi.fn((cond) => {
          if (cond) whereQueries.push(dialect.sqlToQuery(cond));
          return makeChain(selectQueue.shift() ?? []);
        }),
      })),
    };
    return chainObj;
  }),
};

vi.mock("@/server/auth/session", () => ({ getSession: mockGetSession }));
vi.mock("@/server/db", async () => {
  const schema = await vi.importActual<typeof import("@/server/db/schema")>(
    "@/server/db/schema",
  );
  return { ...schema, db: mockDb };
});

const { GET: listAttendeesRoute } = await import("@/app/api/events/[id]/attendees/route");
const { GET: listEventsRoute } = await import("@/app/api/events/route");
const { GET: getEventRoute } = await import("@/app/api/events/[id]/route");
const { GET: listStaffRoute } = await import("@/app/api/events/[id]/staff/route");
const { sanitizeLikeInput } = await import("@/server/services/events");

beforeEach(() => {
  vi.clearAllMocks();
  selectQueue.length = 0;
  whereQueries.length = 0;
  mockGetSession.mockResolvedValue({ userId: USER_1, orgId: ORG_A, role: "admin" });
});

describe("GET /api/events/:id/attendees", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("escapes LIKE wildcards and searches by name/phone with pagination and org_id", async () => {
    selectQueue.push(
      [{ id: EVENT_1, orgId: ORG_A }],
      [{ total: 25 }],
      [
        {
          id: "t-1",
          eventId: EVENT_1,
          ticketTypeId: null,
          attendeeName: "100%_Ahmed",
          email: "ahmed@example.com",
          phone: "01012345678",
          status: "outside",
          createdAt: new Date("2026-12-10T10:00:00Z"),
        },
      ],
    );

    const res = await listAttendeesRoute(
      new Request(`http://localhost/api/events/${EVENT_1}/attendees?q=100%25_a&page=2&limit=10`),
      ctx,
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items).toHaveLength(1);
    expect(body.pagination).toEqual({ page: 2, limit: 10, total: 25, totalPages: 3 });
    expect(sanitizeLikeInput("100%_\\a")).toBe("100\\%\\_\\\\a");
    expect(whereQueries.every((q) => q.sql.includes("org_id") && q.params.includes(ORG_A))).toBe(true);
    expect(whereQueries[1]?.params).toContain("%100\\%\\_a%");
  });

  it("returns 400 on invalid UUID or invalid pagination params", async () => {
    const badId = await listAttendeesRoute(
      new Request("http://localhost/api/events/not-uuid/attendees"),
      { params: Promise.resolve({ id: "not-uuid" }) },
    );
    expect(badId.status).toBe(400);

    const badLimit = await listAttendeesRoute(
      new Request(`http://localhost/api/events/${EVENT_1}/attendees?limit=500`),
      ctx,
    );
    expect(badLimit.status).toBe(400);
  });

  it("returns 401 without session and 403 for oc role", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    expect(
      (await listAttendeesRoute(new Request(`http://localhost/api/events/${EVENT_1}/attendees`), ctx)).status,
    ).toBe(401);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    expect(
      (await listAttendeesRoute(new Request(`http://localhost/api/events/${EVENT_1}/attendees`), ctx)).status,
    ).toBe(403);
  });

  it("returns 404 when event belongs to another org", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);

    const res = await listAttendeesRoute(
      new Request(`http://localhost/api/events/${EVENT_1}/attendees?q=sara`),
      ctx,
    );
    expect(res.status).toBe(404);
    expect(whereQueries[0]?.params).toContain(ORG_B);
  });
});

describe("Dashboard read endpoints", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("lists org events and enforces auth", async () => {
    selectQueue.push([{ id: EVENT_1, orgId: ORG_A, name: "Summit" }]);
    const ok = await listEventsRoute(new Request("http://localhost/api/events"));
    expect(ok.status).toBe(200);
    expect(whereQueries[0]?.params).toContain(ORG_A);

    mockGetSession.mockResolvedValueOnce(null);
    expect((await listEventsRoute(new Request("http://localhost/api/events"))).status).toBe(401);
  });

  it("fetches event detail and staff scoped to org_id (404 across orgs)", async () => {
    selectQueue.push([{ id: EVENT_1, orgId: ORG_A }], []);
    expect((await getEventRoute(new Request(`http://localhost/api/events/${EVENT_1}`), ctx)).status).toBe(200);

    selectQueue.push([{ id: EVENT_1, orgId: ORG_A }], []);
    expect((await listStaffRoute(new Request(`http://localhost/api/events/${EVENT_1}/staff`), ctx)).status).toBe(200);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);
    expect((await listStaffRoute(new Request(`http://localhost/api/events/${EVENT_1}/staff`), ctx)).status).toBe(404);
  });
});
