import { PgDialect } from "drizzle-orm/pg-core";
import { beforeEach, describe, expect, it, vi } from "vitest";

const dialect = new PgDialect();
const whereSql: string[] = [];
const limitArgs: number[] = [];
let rows: unknown[] = [];

function makeChain() {
  const chain = {
    from: vi.fn(() => chain),
    where: vi.fn((condition: unknown) => {
      whereSql.push(dialect.sqlToQuery(condition as never).sql);
      return chain;
    }),
    orderBy: vi.fn(() => chain),
    limit: vi.fn(async (limit: number) => {
      limitArgs.push(limit);
      return rows;
    }),
  };
  return chain;
}

const mockDb = { select: vi.fn(() => makeChain()) };

vi.mock("@/server/db", async () => {
  const schema = await vi.importActual<typeof import("@/server/db/schema")>(
    "@/server/db/schema",
  );
  return { db: mockDb, events: schema.events };
});

const { listPublicUpcomingEvents } = await import(
  "@/server/services/public-events"
);

describe("listPublicUpcomingEvents", () => {
  beforeEach(() => {
    rows = [];
    whereSql.length = 0;
    limitArgs.length = 0;
  });

  it("filters to explicitly public, upcoming events without an org filter", async () => {
    rows = [
      {
        id: "e1",
        name: "Cairo Tech Summit",
        slug: "cairo-tech-summit",
        description: null,
        location: "New Cairo",
        startsAt: new Date("2026-06-12T15:00:00.000Z"),
        registrationOpen: true,
      },
    ];

    const result = await listPublicUpcomingEvents();

    expect(result).toHaveLength(1);
    expect(whereSql).toHaveLength(1);
    expect(whereSql[0]).toContain('"events"."is_public" = $1');
    expect(whereSql[0]).toContain('"events"."starts_at" >= now()');
    expect(whereSql[0]).not.toContain('"events"."org_id"');
    expect(limitArgs).toEqual([50]);
  });

  it("returns only the public fields", async () => {
    rows = [
      {
        id: "e1",
        name: "Cairo Tech Summit",
        slug: "cairo-tech-summit",
        description: "A summit",
        location: null,
        startsAt: new Date("2026-06-12T15:00:00.000Z"),
        registrationOpen: false,
      },
    ];

    const [event] = await listPublicUpcomingEvents(10);

    expect(limitArgs).toEqual([10]);
    expect(Object.keys(event).sort()).toEqual(
      [
        "description",
        "id",
        "location",
        "name",
        "registrationOpen",
        "slug",
        "startsAt",
      ].sort(),
    );
  });
});
