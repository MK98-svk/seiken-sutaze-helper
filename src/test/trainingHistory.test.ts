import { describe, expect, it } from "vitest";
import { summarizeHistory, trendOf, setScore, HistorySetRow } from "../lib/trainingHistory";

const row = (performedAt: string, weight: number | null, reps: number, exerciseId = "bench"): HistorySetRow => ({
  exerciseId,
  exerciseName: exerciseId,
  performedAt,
  weight,
  reps,
});

describe("training history for the AI trainer", () => {
  it("needs three trainings before judging a trend", () => {
    expect(trendOf([50, 55])).toBe("malo_dat");
  });

  it("marks an exercise as stagnating when three trainings bring no improvement", () => {
    const rows = [row("2026-12-01", 40, 10), row("2026-12-08", 40, 10), row("2026-12-15", 40, 10)];
    expect(summarizeHistory(rows)[0].trend).toBe("stagnacia");
  });

  it("marks growth when weight or reps went up", () => {
    const rows = [row("2026-12-01", 40, 10), row("2026-12-08", 42.5, 10), row("2026-12-15", 45, 8)];
    expect(summarizeHistory(rows)[0].trend).toBe("rast");
  });

  it("marks a decline when the last training is clearly weaker", () => {
    const rows = [row("2026-12-01", 50, 10), row("2026-12-08", 45, 10), row("2026-12-15", 40, 8)];
    expect(summarizeHistory(rows)[0].trend).toBe("pokles");
  });

  it("reports the sets of the last training, the best weight and the note", () => {
    const rows = [
      row("2026-12-01", 60, 5),
      row("2026-12-15", 40, 10),
      row("2026-12-15", 40, 9),
      row("2026-12-10", null, 12, "pushup"),
    ];
    const [bench, pushup] = summarizeHistory(rows, { bench: "bolí ma rameno" });
    expect(bench).toMatchObject({ id: "bench", sessions: 2, lastDate: "2026-12-15", lastSets: "40×10, 40×9", bestWeightKg: 60, note: "bolí ma rameno" });
    expect(pushup).toMatchObject({ id: "pushup", lastSets: "12", bestWeightKg: 0 });
  });

  it("ignores sets without repetitions and scores bodyweight by reps", () => {
    expect(summarizeHistory([row("2026-12-01", 40, 0)])).toEqual([]);
    expect(setScore(null, 12)).toBe(12);
  });
});
