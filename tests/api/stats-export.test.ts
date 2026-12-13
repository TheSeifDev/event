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
    groupBy: vi.fn(async () => rows),
    limit: vi.fn(() => Object.assign(Promise.resolve(rows), { offset: vi.fn(async () => rows) })),
    orderBy: vi.fn(() => makeChain(rows)),
  });
}

const mockDb = {
  select: vi.fn(() => ({
    from: vi.fn(() => ({
      leftJoin: vi.fn((_tbl, joinCond) => {
        if (joinCond) whereQueries.push(dialect.sqlToQuery(joinCond));
        return {
          where: vi.fn((cond) => {
            if (cond) whereQueries.push(dialect.sqlToQuery(cond));
            return makeChain(selectQueue.shift() ?? []);
          }),
        };
      }),
      where: vi.fn((cond) => {
        if (cond) whereQueries.push(dialect.sqlToQuery(cond));
        return makeChain(selectQueue.shift() ?? []);
      }),
    })),
  })),
};

vi.mock("@/server/auth/session", () => ({ getSession: mockGetSession }));
vi.mock("@/server/db", async () => {
  const schema = await vi.importActual<typeof import("@/server/db/schema")>(
    "@/server/db/schema",
  );
  return { ...schema, db: mockDb };
});

const { GET: statsRoute } = await import("@/app/api/events/[id]/stats/route");
const { GET: exportRoute } = await import("@/app/api/events/[id]/export/route");
const { escapeCsvCell } = await import("@/lib/csv");

beforeEach(() => {
  vi.clearAllMocks();
  selectQueue.length = 0;
  whereQueries.length = 0;
  mockGetSession.mockResolvedValue({ userId: USER_1, orgId: ORG_A, role: "admin" });
});

describe("GET /api/events/:id/stats", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("computes stats in a single aggregate query scoped by org_id (200)", async () => {
    selectQueue.push([{ eventId: EVENT_1, capacity: 100, registered: 40, inside: 25, outside: 15, cancelled: 3 }]);

    const res = await statsRoute(new Request(`http://localhost/api/events/${EVENT_1}/stats`), ctx);
    expect(res.status).toBe(200);
    expect(mockDb.select).toHaveBeenCalledTimes(1);
    expect(await res.json()).toEqual({
      stats: {
        eventId: EVENT_1,
        capacity: 100,
        registered: 40,
        inside: 25,
        outside: 15,
        cancelled: 3,
        remaining: 60,
        attendanceRate: 62.5,
      },
    });
    expect(whereQueries.every((q) => q.sql.includes("org_id") && q.params.includes(ORG_A))).toBe(true);
  });

  it("lets assigned oc staff read stats (200) but not an unassigned oc member (403)", async () => {
    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    selectQueue.push([{ id: "st-1" }]);
    selectQueue.push([
      { eventId: EVENT_1, capacity: 100, registered: 2, inside: 1, outside: 1, cancelled: 0 },
    ]);
    const assigned = await statsRoute(
      new Request(`http://localhost/api/events/${EVENT_1}/stats`),
      ctx,
    );
    expect(assigned.status).toBe(200);
    expect((await assigned.json()).stats.inside).toBe(1);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    selectQueue.push([]);
    const unassigned = await statsRoute(
      new Request(`http://localhost/api/events/${EVENT_1}/stats`),
      ctx,
    );
    expect(unassigned.status).toBe(403);
  });

  it("returns 400 invalid id, 401 no session, 403 other-org oc, 404 other org", async () => {
    expect((await statsRoute(new Request("http://localhost/api/events/bad/stats"), { params: Promise.resolve({ id: "bad" }) })).status).toBe(400);

    mockGetSession.mockResolvedValueOnce(null);
    expect((await statsRoute(new Request(`http://localhost/api/events/${EVENT_1}/stats`), ctx)).status).toBe(401);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    selectQueue.push([]);
    expect((await statsRoute(new Request(`http://localhost/api/events/${EVENT_1}/stats`), ctx)).status).toBe(403);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);
    expect((await statsRoute(new Request(`http://localhost/api/events/${EVENT_1}/stats`), ctx)).status).toBe(404);
  });
});

describe("GET /api/events/:id/export", () => {
  const ctx = { params: Promise.resolve({ id: EVENT_1 }) };

  it("streams CSV with UTF-8 BOM, Arabic text, and CSV injection protection (200)", async () => {
    selectQueue.push(
      [{ id: EVENT_1, orgId: ORG_A, slug: "cairo-summit" }],
      [
        {
          attendeeName: "أحمد محمد",
          email: "ahmed@example.com",
          phone: "+201012345678",
          ticketTypeName: "VIP",
          status: "inside",
          createdAt: new Date("2026-12-10T10:00:00.000Z"),
        },
        {
          attendeeName: "=CMD()",
          email: "-bad@example.com",
          phone: "@calc",
          ticketTypeName: null,
          status: "outside",
          createdAt: new Date("2026-12-10T11:00:00.000Z"),
        },
      ],
    );

    const res = await exportRoute(new Request(`http://localhost/api/events/${EVENT_1}/export`), ctx);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv; charset=utf-8");
    expect(res.headers.get("Content-Disposition")).toContain("cairo-summit-attendees.csv");

    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    const csv = new TextDecoder().decode(bytes.slice(3));
    expect(csv).toContain("أحمد محمد");
    expect(csv).toContain("'+201012345678");
    expect(csv).toContain("'=CMD()");
    expect(csv).toContain("'-bad@example.com");
    expect(csv).toContain("'@calc");
    expect(escapeCsvCell("=1+1")).toBe("'=1+1");
    expect(whereQueries.every((q) => q.sql.includes("org_id") && q.params.includes(ORG_A))).toBe(true);
  });

  it("returns 400 invalid id, 401 no session, 403 oc role, 404 other org", async () => {
    expect((await exportRoute(new Request("http://localhost/api/events/bad/export"), { params: Promise.resolve({ id: "bad" }) })).status).toBe(400);

    mockGetSession.mockResolvedValueOnce(null);
    expect((await exportRoute(new Request(`http://localhost/api/events/${EVENT_1}/export`), ctx)).status).toBe(401);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_A, role: "oc" });
    expect((await exportRoute(new Request(`http://localhost/api/events/${EVENT_1}/export`), ctx)).status).toBe(403);

    mockGetSession.mockResolvedValueOnce({ userId: USER_1, orgId: ORG_B, role: "admin" });
    selectQueue.push([]);
    expect((await exportRoute(new Request(`http://localhost/api/events/${EVENT_1}/export`), ctx)).status).toBe(404);
  });
});
