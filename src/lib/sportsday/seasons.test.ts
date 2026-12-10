import { describe, expect, it } from "vitest";
import { hasSeasonResults, seasonState } from "./seasons";
import type { RawData } from "./report";

const raw: RawData = {
  settings: { title: "Sports Day 2026", date: "2026-11-20", start: "08:00", venue: "Stadium", scheme: { points: [8, 7, 6], rest: 1 }, nameDisplay: "full", finalised: true, finalisedAt: 100 },
  houses: [{ id: 1, name: "Ravens", color: "#eab308", sort: 1 }],
  athletes: [],
  events: [{ id: 1, name: "100m", level: "Senior", gender: "F", kind: "individual", measure: "time", relay_legs: 0, sched_time: "", status: "final", heat_starts: {}, sort: 1, created_at: 1, updated_at: 2 }],
  entries: [{ id: 1, event_id: 1, athlete_id: null, name: "Runner", house_id: 1, heat: 1, performance: "12", perf_value: 12, status: "ok", updated_by: null, updated_at: 2 }],
};

describe("preserved seasons", () => {
  it("keeps 2026 scoring and results independent of a later season", () => {
    const saved = structuredClone(raw);
    const later = structuredClone(raw);
    later.settings.date = "2027-11-20";
    later.settings.scheme.points = [100];
    later.entries = [];
    const state = seasonState(saved, 1234);
    expect(state.settings.date).toBe("2026-11-20");
    expect(state.standings[0]?.points).toBe(8);
    expect(state.progress.done).toBe(1);
    expect(state.generatedAt).toBe(1234);
    expect(seasonState(later, 1235).standings[0]?.points).toBe(0);
  });
  it("recognises recorded results before resetting or relabelling a year", () => {
    expect(hasSeasonResults(raw)).toBe(true);
    expect(hasSeasonResults({ entries: [], relaySplits: [] })).toBe(false);
    expect(hasSeasonResults({ entries: [], relaySplits: [{ entry_id: 1, leg: 1, cumulative_ms: 100 }] })).toBe(true);
  });
});