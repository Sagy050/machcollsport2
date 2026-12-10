import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ saved: false, recorded: true, writes: [] as { label: string; data: unknown }[] }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table: string) {
      let single = false;
      const query = {
        select: () => query, order: () => query, range: () => query,
        eq: () => query, limit: () => query,
        maybeSingle: () => { single = true; return query; },
        insert: (value: { label: string; data: unknown }) => {
          mock.writes.push(value); mock.saved = true;
          return Promise.resolve({ data: null, error: null });
        },
        then(resolve: (value: unknown) => unknown) {
          const data = table === "app_settings" ? { value: { date: "2026-11-20" } } :
            table === "backups" && single ? (mock.saved ? { id: 1 } : null) :
            table === "sd_entries" && mock.recorded ? [{ perf_value: 12, status: "ok" }] : [];
          return Promise.resolve({ data, error: null }).then(resolve);
        },
      };
      return query;
    },
  },
}));

import { archiveSeason } from "./store";

describe("season preservation", () => {
  beforeEach(() => { mock.saved = false; mock.recorded = true; mock.writes = []; });
  it("saves results as 2026 and never replaces an existing archive", async () => {
    await archiveSeason();
    await archiveSeason();
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]?.label).toBe("season-2026-final-results");
    expect(mock.writes[0]?.data).toMatchObject({ entries: [{ perf_value: 12, status: "ok" }] });
  });
  it("does not save an empty new season as completed results", async () => {
    mock.recorded = false;
    await archiveSeason();
    expect(mock.writes).toHaveLength(0);
  });
});