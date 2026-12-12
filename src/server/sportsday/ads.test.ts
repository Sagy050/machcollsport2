import { beforeEach, describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], nextId: 1 }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table: string) {
      let id: unknown;
      let active: unknown;
      let single = false;
      let action = "read";
      let values: Record<string, unknown> = {};
      const query = {
        select: () => query, order: () => query,
        eq: (key: string, value: unknown) => {
          if (key === "id") id = value;
          if (key === "is_active") active = value;
          return query;
        },
        maybeSingle: () => { single = true; return query; },
        single: () => { single = true; return query; },
        insert: (data: Record<string, unknown>) => { action = "insert"; values = data; return query; },
        update: (data: Record<string, unknown>) => { action = "update"; values = data; return query; },
        delete: () => { action = "delete"; return query; },
        then(resolve: (value: unknown) => unknown) {
          if (table !== "ads") return Promise.resolve({ data: null, error: null }).then(resolve);
          if (action === "insert") mock.rows.push({ id: mock.nextId++, ...values });
          if (action === "update") mock.rows = mock.rows.map(row => row["id"] === id ? { ...row, ...values } : row);
          if (action === "delete") mock.rows = mock.rows.filter(row => row["id"] !== id);
          const rows = mock.rows.filter(row => (id === undefined || row["id"] === id) && (active === undefined || row["is_active"] === active));
          return Promise.resolve({ data: single ? rows[rows.length - 1] ?? null : rows, error: null }).then(resolve);
        },
      };
      return query;
    },
  },
}));

import { deleteAd, listAds, saveAd } from "./store";

const fields = { club_name: "Test club", title: "Test offer", representative_name: "Test representative", phone: "+266 2231 3224" };
describe("club ads", () => {
  beforeEach(() => { mock.rows = []; mock.nextId = 1; });
  it("keeps new ads hidden until an admin makes them visible", async () => {
    const ad = await saveAd(null, null, fields, null);
    expect(ad?.is_active).toBe(false);
    expect(await listAds(true)).toHaveLength(0);
    expect(await listAds()).toHaveLength(1);
    await saveAd(null, ad!.id, { is_active: true }, null);
    expect(await listAds(true)).toMatchObject([{ title: "Test offer", phone: "+266 2231 3224" }]);
    await saveAd(null, ad!.id, { is_active: false }, null);
    expect(await listAds(true)).toHaveLength(0);
  });
  it("preserves contact details when editing and removes deleted listings", async () => {
    const ad = await saveAd(null, null, { ...fields, is_active: true }, null);
    await saveAd(null, ad!.id, { title: "Updated offer" }, null);
    expect(await listAds(true)).toMatchObject([{ title: "Updated offer", representative_name: "Test representative", phone: "+266 2231 3224" }]);
    await deleteAd(null, ad!.id);
    expect(await listAds()).toHaveLength(0);
  });
  it("rejects invalid contact numbers instead of saving unusable call links", async () => {
    await expect(saveAd(null, null, { ...fields, phone: "not-a-number" }, null)).rejects.toThrow("Phone must include 7 to 15 digits");
    expect(mock.rows).toHaveLength(0);
  });
});