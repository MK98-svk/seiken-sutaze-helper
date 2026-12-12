import { describe, expect, it } from "vitest";
import { getCompetitionTier, getPlacementScore } from "../lib/competitionScoring";

describe("Transylvania Cup scoring", () => {
  it("is an international open competition, not a world championship", () => {
    expect(getCompetitionTier("Transylvania Cup")).toBe("international");
    expect(getCompetitionTier("Transylvania WUKF World Cup")).toBe("international");
  });

  it("awards the same medal points as Slovakia Open", () => {
    for (const [placement, points] of [[1, 3.5], [2, 2.5], [3, 1.5]]) {
      expect(getPlacementScore(placement, "Transylvania Cup")).toBe(points);
      expect(getPlacementScore(placement, "Transylvania Cup")).toBe(
        getPlacementScore(placement, "XXIX Slovakia Open"),
      );
    }
  });
});