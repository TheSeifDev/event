import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const ORG_A = "11111111-1111-4111-8111-111111111111";
const ORG_B = "22222222-2222-4222-8222-222222222222";
const EVENT_1 = "44444444-4444-4444-8444-444444444444";
const TICKET_1 = "55555555-5555-4555-8555-555555555555";
const MEMBER_1 = "66666666-6666-4666-8666-666666666666";
const TOKEN = "a".repeat(64);
const TYPE_1 = "88888888-8888-4888-8888-888888888888";

const dialect = new PgDialect();
const selectQueue: unknown[][] = [];
const updateQueue: unknown[][] = [];
const insertQueue: unknown[][] = [];
const selectWheres: Array<{ sql: string; params: unknown[] }> = [];
const updateWheres: Array<{ sql: string; params: unknown[] }> = [];
const updatePayloads: Array<Record<string, unknown>> = [];
const insertPayloads: Array<Record<string, unknown>> = [];
const lockStrengths: string[] = [];

const mockGetSession = vi.fn();
const mockIsEventStaff = vi.fn();

function capture(target: Array<{ sql: string; params: unknown[] }>, cond: unknown) {
  if (cond) {
    target.push(dialect.sqlToQuery(cond as never));
  }
}

function makeExecutor() {
  const exec = {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn((cond: unknown) => {
          capture(selectWheres, cond);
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
    update: vi.fn(() => ({
      set: vi.fn((values: Record<string, unknown>) => {
        updatePayloads.push(values);
        return {
          where: vi.fn((cond: unknown) => {
            capture(updateWheres, cond);
            const rows = updateQueue.shift() ?? [];
            return { returning: vi.fn(async () => rows) };
          }),
        };
      }),
    })),
    insert: vi.fn(() => ({
      values: vi.fn((values: Record<string, unknown>) => {
        insertPayloads.push(values);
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
  return { ...schema, db: mockDb, isPgUniqueViolation: () => false };
});

vi.mock("@/server/auth/session", () => ({ getSession: mockGetSession }));
vi.mock("@/server/services/events", () => ({ isEventStaff: mockIsEventStaff }));

const { scanTicket } = await import("@/server/services/scan");
const { ConflictError, NotFoundError } = await import("@/server/services/errors");
const scanRouteModule = await import("@/app/api/events/[id]/scan/route");

function eventRow(orgId = ORG_A, trackExit = true) {
  return {
    id: EVENT_1,
    orgId,
    name: "Demo Summit",
    slug: "demo-summit",
    capacity: 100,
    startsAt: new Date("2026-06-01T18:00:00Z"),
    trackExit,
  };
}

function ticketRow(status = "outside", orgId = ORG_A) {
  return {
    id: TICKET_1,
    orgId,
    eventId: EVENT_1,
    attendeeName: "Sara Adel",
    email: "sara@example.com",
    token: TOKEN,
    status,
  };
}

function checkInRow(direction = "in") {
  return {
    id: "77777777-7777-4777-8777-777777777777",
    ticketId: TICKET_1,
    direction,
    scannedAt: new Date("2026-06-01T18:05:00Z"),
  };
}

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api/events/x/scan", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function scanContext(id = EVENT_1) {
  return { params: Promise.resolve({ id }) };
}

async function scanRoute(req: Request, context = scanContext()) {
  const handler = scanRouteModule.POST as unknown as (
    req: Request,
    context: { params: Promise<{ id: string }> },
  ) => Promise<Response>;
  return handler(req, context);
}

beforeEach(() => {
  selectQueue.length = 0;
  updateQueue.length = 0;
  insertQueue.length = 0;
  selectWheres.length = 0;
  updateWheres.length = 0;
  updatePayloads.length = 0;
  insertPayloads.length = 0;
  lockStrengths.length = 0;
  mockGetSession.mockReset();
  mockIsEventStaff.mockReset();
});

describe("scanTicket", () => {
  it("locks the ticket row and scopes the lookup to the event and the org", async () => {
    selectQueue.push([eventRow()], [ticketRow()]);
    updateQueue.push([ticketRow("inside")]);
    insertQueue.push([checkInRow()]);

    await scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1);

    expect(lockStrengths).toEqual(["update"]);

    const ticketLookup = selectWheres[1];
    expect(ticketLookup.sql).toContain('"event_id"');
    expect(ticketLookup.sql).toContain('"org_id"');
    expect(ticketLookup.params).toEqual(
      expect.arrayContaining([TOKEN, EVENT_1, ORG_A]),
    );
  });

  it("rejects a QR code that belongs to a different event", async () => {
    selectQueue.push([eventRow()], []);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(updatePayloads).toHaveLength(0);
    expect(insertPayloads).toHaveLength(0);
  });

  it("rejects a cancelled ticket", async () => {
    selectQueue.push([eventRow()], [ticketRow("cancelled")]);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1),
    ).rejects.toThrow("cancelled");

    expect(updatePayloads).toHaveLength(0);
  });

  it("rejects a second check-in while the attendee is already inside", async () => {
    selectQueue.push([eventRow()], [ticketRow("inside")]);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(insertPayloads).toHaveLength(0);
  });

  it("rejects an exit scan when the event disables exit tracking", async () => {
    selectQueue.push([eventRow(ORG_A, false)]);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "out", token: TOKEN }, MEMBER_1),
    ).rejects.toThrow("Exit scanning is disabled for this event");

    expect(updatePayloads).toHaveLength(0);
    expect(insertPayloads).toHaveLength(0);
  });

  it("still checks attendees in when exit tracking is disabled", async () => {
    selectQueue.push([eventRow(ORG_A, false)], [ticketRow("outside")]);
    updateQueue.push([ticketRow("inside")]);
    insertQueue.push([checkInRow()]);

    const result = await scanTicket(
      ORG_A,
      EVENT_1,
      { direction: "in", token: TOKEN },
      MEMBER_1,
    );

    expect(result.direction).toBe("in");
    expect(insertPayloads).toHaveLength(1);
  });

  it("still rejects a second check-in when exit tracking is disabled", async () => {
    selectQueue.push([eventRow(ORG_A, false)], [ticketRow("inside")]);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1),
    ).rejects.toThrow("already inside");

    expect(updatePayloads).toHaveLength(0);
  });

  it("writes the check-in row with the direction and the scanner", async () => {
    selectQueue.push([eventRow()], [ticketRow("inside")]);
    updateQueue.push([ticketRow("outside")]);
    insertQueue.push([checkInRow("out")]);

    const result = await scanTicket(
      ORG_A,
      EVENT_1,
      { direction: "out", ticketId: TICKET_1 },
      MEMBER_1,
    );

    expect(result.direction).toBe("out");
    expect(insertPayloads[0]).toEqual({
      orgId: ORG_A,
      eventId: EVENT_1,
      ticketId: TICKET_1,
      scannedBy: MEMBER_1,
      direction: "out",
    });
  });

  it("makes the update conditional on the status it read, so a racing scan loses", async () => {
    selectQueue.push([eventRow()], [ticketRow("outside")]);
    updateQueue.push([]);

    await expect(
      scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(updatePayloads[0]).toEqual({ status: "inside" });
    expect(updateWheres[0].params).toEqual(
      expect.arrayContaining([TICKET_1, ORG_A, "outside"]),
    );
    expect(insertPayloads).toHaveLength(0);
  });

  it("returns the ticket type name for the door overlay", async () => {
    const typedTicket = { ...ticketRow(), ticketTypeId: TYPE_1 };
    selectQueue.push([eventRow()], [typedTicket], [{ name: "VIP" }]);
    updateQueue.push([{ ...typedTicket, status: "inside" }]);
    insertQueue.push([checkInRow()]);

    const result = await scanTicket(
      ORG_A,
      EVENT_1,
      { direction: "in", token: TOKEN },
      MEMBER_1,
    );

    expect(result.ticketTypeName).toBe("VIP");
  });

  it("never trusts a ticket row from another organization", async () => {
    selectQueue.push([eventRow()], [ticketRow("outside", ORG_B)]);
    updateQueue.push([ticketRow("inside", ORG_B)]);
    insertQueue.push([checkInRow()]);

    await scanTicket(ORG_A, EVENT_1, { direction: "in", token: TOKEN }, MEMBER_1);

    // The lookup asked for ORG_A, so the mock returning an ORG_B row can only
    // happen if the org filter were missing from the WHERE clause.
    expect(selectWheres[1].params).toContain(ORG_A);
    expect(updateWheres[0].params).toContain(ORG_A);
  });
});

describe("POST /api/events/:id/scan", () => {
  it("returns 401 without a session", async () => {
    mockGetSession.mockResolvedValue(null);

    const response = await scanRoute(jsonRequest({ direction: "in", token: TOKEN }));

    expect(response.status).toBe(401);
    expect(selectWheres).toHaveLength(0);
  });

  it("returns 403 for door staff who are not assigned to this event", async () => {
    mockGetSession.mockResolvedValue({
      userId: MEMBER_1,
      orgId: ORG_A,
      role: "oc",
    });
    mockIsEventStaff.mockResolvedValue(false);

    const response = await scanRoute(jsonRequest({ direction: "in", token: TOKEN }));

    expect(response.status).toBe(403);
    expect(mockIsEventStaff).toHaveBeenCalledWith(ORG_A, EVENT_1, MEMBER_1);
  });

  it("lets assigned door staff scan and returns the door payload", async () => {
    mockGetSession.mockResolvedValue({
      userId: MEMBER_1,
      orgId: ORG_A,
      role: "oc",
    });
    mockIsEventStaff.mockResolvedValue(true);
    selectQueue.push([eventRow()], [ticketRow()]);
    updateQueue.push([ticketRow("inside")]);
    insertQueue.push([checkInRow()]);

    const response = await scanRoute(jsonRequest({ direction: "in", token: TOKEN }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({
      message: "Checked in",
      direction: "in",
      ticket: {
        id: TICKET_1,
        attendeeName: "Sara Adel",
        email: "sara@example.com",
        // The status after the scan, which is what the door UI renders.
        status: "inside",
        ticketTypeName: null,
      },
      event: { id: EVENT_1, name: "Demo Summit", slug: "demo-summit" },
      checkIn: {
        id: "77777777-7777-4777-8777-777777777777",
        scannedAt: expect.any(String),
      },
    });
  });

  it("returns 400 for a QR payload that is not a 64 character token", async () => {
    mockGetSession.mockResolvedValue({ userId: MEMBER_1, orgId: ORG_A, role: "admin" });

    const response = await scanRoute(
      jsonRequest({ direction: "in", token: "https://example.com/t/short" }),
    );

    expect(response.status).toBe(400);
    expect(selectWheres).toHaveLength(0);
  });

  it("returns 400 when both token and ticketId are sent", async () => {
    mockGetSession.mockResolvedValue({ userId: MEMBER_1, orgId: ORG_A, role: "admin" });

    const response = await scanRoute(
      jsonRequest({ direction: "in", token: TOKEN, ticketId: TICKET_1 }),
    );

    expect(response.status).toBe(400);
  });

  it("returns 409 with the reason when the attendee is already inside", async () => {
    mockGetSession.mockResolvedValue({ userId: MEMBER_1, orgId: ORG_A, role: "admin" });
    selectQueue.push([eventRow()], [ticketRow("inside")]);

    const response = await scanRoute(jsonRequest({ direction: "in", token: TOKEN }));

    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatch(/already inside/);
  });

  it("returns 409 when exit scanning is disabled for the event", async () => {
    mockGetSession.mockResolvedValue({ userId: MEMBER_1, orgId: ORG_A, role: "admin" });
    selectQueue.push([eventRow(ORG_A, false)]);

    const response = await scanRoute(jsonRequest({ direction: "out", token: TOKEN }));

    expect(response.status).toBe(409);
    expect((await response.json()).error).toMatch(/Exit scanning is disabled/);
    expect(insertPayloads).toHaveLength(0);
  });

  it("returns 400 for a malformed event id before reading the session", async () => {
    const response = await scanRoute(
      jsonRequest({ direction: "in", token: TOKEN }),
      scanContext("not-a-uuid"),
    );

    expect(response.status).toBe(400);
    expect(mockGetSession).not.toHaveBeenCalled();
  });
});
