import { computeState, type RawData } from "./report";

/** Use each season's own scoring settings, houses and roster, never today's values. */
export function seasonState(raw: RawData, savedAt: number) {
  return { ...computeState(raw, { version: savedAt }), generatedAt: savedAt };
}

export function hasSeasonResults(raw: Pick<RawData, "entries" | "relaySplits">) {
  return raw.entries.some((entry) => entry.perf_value !== null || entry.status !== "ok") ||
    !!raw.relaySplits?.length;
}