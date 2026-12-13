import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const ORG_B = "22222222-2222-4222-8222-222222222222";
const USER_1 = "33333333-3333-4333-8333-333333333333";
const EVENT_1 = "44444444-4444-4444-8444-444444444444";
const MEMBER_1 = "55555555-5555-4555-8555-555555555555";

const dialect = new PgDialect();
const mockGetSession = vi.fn();
const selectQueue: unknown[][] = [];
const insertQueue: unknown[][] = [];
const updateQueue: unknown[][] = [];
const whereQueries: Array<{ sql: string; params: unknown[] }> = [];
const insertedPayloads: unknown[] = [];

function makeExecutor() {
  const exec = {
    select: vi.fn(() => ({
      from: vi.fn(() => {
        const chain = {
          where: vi.fn((cond) => {
            if (cond) whereQueries.push(dialect.sqlToQuery(cond));
            const rows = selectQueue.shift() ?? [];
            return Object.assign(Promise.resolve(rows), {
              limit: vi.fn(async () => rows),
              orderBy: vi.fn(async () => rows),
            });
          }),
        } as Record<string, unknown> & { where: ReturnType<typeof vi.fn> };
        chain.innerJoin = vi.fn(() => chain);
        return chain;
      }),
    })),
    insert: vi.fn(() => ({
      values: vi.fn((vals: unknown) => {
        insertedPayloads.push(vals);
        const rows = insertQueue.shift() ?? [];
        return { returning: vi.fn(async () => rows) };
      }),
    })),
    update: vi.fn(() => ({
      set: vi.fn(() => ({
        where: vi.fn((cond) => {
          if (cond) whereQueries.push(dialect.sqlToQuery(cond));
          const rows = updateQueue.shift() ?? [];
          return { returning: vi.fn(async () => rows) };
        }),
      })),
    })),
    transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(exec)),
  };
  return exec;
}

const mockDb = makeExecutor();

vi.mock("@/server/auth/session", () => ({ getSession: mockGetSession }));
vi.mock("@/server/db", async () => {
  const schema = await vi.importActual<typeof import("@/server/db/schema")>(
    "@/server/db/schema",
  );
  return { ...schema, db: mockDb };
});

const { POST: createEventRoute } = await import("@/app/api/events/route");
const { GET: listEventsRoute } = await import("@/app/api/events/route");
const { PATCH: updateEventRoute } = await import("@/app/api/events/[id]/route");
const { POST: assignStaffRoute } = await import("@/app/api/events/[id]/staff/route");
const { createTicketType } = await import("@/server/services/events");
const { NotFoundError, ValidationError } = await import("@/server/services/errors");

const jsonReq = (url: string, method: string, body: unknown) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const eventRow = (overrides = {}) => ({
  id: EVENT_1,
  orgId: ORG_A,
  name: "Cairo Summit",
  slug: "cairo-summit-abc123",
  capacity: 100,
  registrationOpen: true,
  startsAt: new Date("2026-12-20T09:00:00Z"),
  endsAt: new Date("2026-12-20T17:00:00Z"),
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
  selectQueue.length = 0;
  insertQueue.length = 0;
  updateQueue.length = 0;
  whereQueries.length = 0;
  insertedPayloads.length = 0;
  mockGetSession.mockResolvedValue({ userId: USER_1, orgId: ORG_A, role: "admin" });
});

describe("GET /api/events", () => {
  it("returns the org event list with the caller role", async () => {
    selectQueue.push([eventRow()]);
    const res = await listEventsRoute(new Request("http://localhost/api/events"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.role).toBe("admin");
    expect(body.events).toHaveLength(1);
  });

  it("returns only assigned events to an oc member", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    selectQueue.push([eventRow()]);
    const res = await listEventsRoute(new Request("http://localhost/api/events"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.role).toBe("oc");
    expect(body.events).toHaveLength(1);
    expect(
      whereQueries.some((q) => q.params.includes(ORG_A) && q.params.includes(USER_1)),
    ).toBe(true);
  });

  it("returns 401 without session", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await listEventsRoute(new Request("http://localhost/api/events"));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/events", () => {
  const validBody = {
    name: "Cairo Summit",
    startsAt: "2026-12-20T09:00:00.000Z",
    capacity: 100,
    orgId: ORG_B,
    ticketTypes: [{ name: "VIP", quota: 40 }],
  };

  it("creates event with auto slug, session orgId, and ticketTypes (201)", async () => {
    insertQueue.push([eventRow()], [{ id: "tt-1", orgId: ORG_A, name: "VIP", quota: 40 }]);
    const res = await createEventRoute(jsonReq("http://localhost/api/events", "POST", validBody));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.event.slug).toBe("cairo-summit-abc123");
    expect(body.ticketTypes).toHaveLength(1);
    expect((insertedPayloads[0] as { orgId: string; slug: string }).orgId).toBe(ORG_A);
    expect((insertedPayloads[0] as { slug: string }).slug).toMatch(/^cairo-summit-[a-f0-9]{6}$/);
  });

  it("returns 400 on validation failure", async () => {
    const res = await createEventRoute(
      jsonReq("http://localhost/api/events", "POST", { name: "", capacity: 0 }),
    );
    expect(res.status).toBe(400);
  });

  it("returns 401 without session", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    const res = await createEventRoute(jsonReq("http://localhost/api/events", "POST", validBody));
    expect(res.status).toBe(401);
  });

  it("returns 403 for oc role", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    const res = await createEventRoute(jsonReq("http://localhost/api/events", "POST", validBody));
    expect(res.status).toBe(403);
  });
});

describe("PATCH /api/events/:id", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("updates event and closes registration (200)", async () => {
    selectQueue.push([eventRow()]);
    updateQueue.push([eventRow({ registrationOpen: false })]);
    const res = await updateEventRoute(
      jsonReq(`http://localhost/api/events/${EVENT_1}`, "PATCH", { registrationOpen: false }),
      ctx,
    );
    expect(res.status).toBe(200);
    expect((await res.json()).event.registrationOpen).toBe(false);
    expect(whereQueries.every((q) => q.sql.includes("org_id") && q.params.includes(ORG_A))).toBe(true);
  });

  it("returns 400 on invalid UUID or empty body", async () => {
    const badId = await updateEventRoute(
      jsonReq("http://localhost/api/events/bad-id", "PATCH", { registrationOpen: false }),
      { params: Promise.resolve({ id: "bad-id" }) },
    );
    expect(badId.status).toBe(400);
    const empty = await updateEventRoute(jsonReq(`http://localhost/api/events/${EVENT_1}`, "PATCH", {}), ctx);
    expect(empty.status).toBe(400);
  });

  it("returns 401 without session and 403 for oc role", async () => {
    mockGetSession.mockResolvedValueOnce(null);
    expect((await updateEventRoute(jsonReq(`http://localhost/api/events/${EVENT_1}`, "PATCH", { name: "X" }), ctx)).status).toBe(401);
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    expect((await updateEventRoute(jsonReq(`http://localhost/api/events/${EVENT_1}`, "PATCH", { name: "X" }), ctx)).status).toBe(403);
  });

  it("returns 404 when event belongs to another org", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);
    const res = await updateEventRoute(
      jsonReq(`http://localhost/api/events/${EVENT_1}`, "PATCH", { registrationOpen: false }),
      ctx,
    );
    expect(res.status).toBe(404);
    expect(whereQueries[0]?.params).toContain(ORG_B);
  });
});

describe("POST /api/events/:id/staff", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("assigns existing member by memberId (201)", async () => {
    selectQueue.push([eventRow()], [{ id: MEMBER_1, orgId: ORG_A, role: "oc" }], []);
    insertQueue.push([{ id: "st-1", orgId: ORG_A, eventId: EVENT_1, memberId: MEMBER_1 }]);
    const res = await assignStaffRoute(
      jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }),
      ctx,
    );
    expect(res.status).toBe(201);
  });

  it("creates new oc member by email+name and assigns (201)", async () => {
    const newMember = { id: MEMBER_1, orgId: ORG_A, email: "oc@example.com", name: "Sara", role: "oc" };
    selectQueue.push([eventRow()], [], []);
    insertQueue.push([newMember], [{ id: "st-1", orgId: ORG_A, eventId: EVENT_1, memberId: MEMBER_1 }]);
    const res = await assignStaffRoute(
      jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { email: "OC@Example.com", name: "Sara" }),
      ctx,
    );
    expect(res.status).toBe(201);
    expect((await res.json()).member.role).toBe("oc");
  });

  it("returns 400 on invalid input, 401 without session, 403 for oc", async () => {
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", {}), ctx)).status).toBe(400);
    mockGetSession.mockResolvedValueOnce(null);
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }), ctx)).status).toBe(401);
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }), ctx)).status).toBe(403);
  });

  it("returns 404 when event or member belongs to another org, and 409 if already assigned", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }), ctx)).status).toBe(404);

    selectQueue.push([eventRow()], []);
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }), ctx)).status).toBe(404);

    selectQueue.push([eventRow()], [{ id: MEMBER_1, orgId: ORG_A, role: "oc" }], [{ id: "existing" }]);
    expect((await assignStaffRoute(jsonReq(`http://localhost/api/events/${EVENT_1}/staff`, "POST", { memberId: MEMBER_1 }), ctx)).status).toBe(409);
  });
});

describe("createTicketType service", () => {
  it("enforces org ownership (404) and capacity (400)", async () => {
    selectQueue.push([]);
    await expect(createTicketType(ORG_B, EVENT_1, { name: "VIP", quota: 10 })).rejects.toThrow(NotFoundError);

    selectQueue.push([eventRow({ capacity: 50 })], [{ allocated: 40 }]);
    await expect(createTicketType(ORG_A, EVENT_1, { name: "VIP", quota: 20 })).rejects.toThrow(ValidationError);

    selectQueue.push([eventRow({ capacity: 50 })], [{ allocated: 40 }]);
    insertQueue.push([{ id: "tt-2", orgId: ORG_A, eventId: EVENT_1, name: "VIP", quota: 10 }]);
    const created = await createTicketType(ORG_A, EVENT_1, { name: "VIP", quota: 10 });
    expect(created.quota).toBe(10);
  });
});
