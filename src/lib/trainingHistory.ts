// Súhrn odcvičených sérií pre AI trénera: čo cvičenec naposledy cvičil,
// s akou záťažou a či sa na cviku zlepšuje, stagnuje alebo klesá.

export interface HistorySetRow {
  exerciseId: string;
  exerciseName: string;
  performedAt: string; // YYYY-MM-DD
  weight: number | null;
  reps: number | null;
}

export type Trend = "malo_dat" | "rast" | "stagnacia" | "pokles";

export interface ExerciseHistory {
  id: string;
  name: string;
  sessions: number;
  lastDate: string;
  /** Série posledného tréningu, napr. "40×10, 40×9, 40×8" (kg×opakovania) alebo "12, 10" pri vlastnej váhe. */
  lastSets: string;
  bestWeightKg: number;
  trend: Trend;
  note?: string;
}

/** Výkon série: odhad maxima pri záťaži, inak počet opakovaní. */
export function setScore(weight: number | null, reps: number | null): number {
  const w = Number(weight) || 0;
  const r = Number(reps) || 0;
  if (r <= 0) return 0;
  return w > 0 ? w * (1 + r / 30) : r;
}

/** Trend z najlepšej série jednotlivých tréningov, zoradených od najstaršieho. */
export function trendOf(scores: number[]): Trend {
  if (scores.length < 3) return "malo_dat";
  const [a, b, c] = scores.slice(-3);
  if (Math.max(b, c) > a) return "rast";
  return c < a * 0.95 ? "pokles" : "stagnacia";
}

const fmtSet = (w: number | null, r: number | null) => {
  const weight = Number(w) || 0;
  const reps = Number(r) || 0;
  return weight > 0 ? `${weight}×${reps}` : `${reps}`;
};

export function summarizeHistory(
  rows: HistorySetRow[],
  notes: Record<string, string> = {},
  limit = 25,
): ExerciseHistory[] {
  const byExercise = new Map<string, { name: string; days: Map<string, HistorySetRow[]> }>();
  for (const r of rows) {
    if (!r.exerciseId || !(Number(r.reps) > 0)) continue;
    let ex = byExercise.get(r.exerciseId);
    if (!ex) byExercise.set(r.exerciseId, (ex = { name: r.exerciseName, days: new Map() }));
    const day = ex.days.get(r.performedAt) ?? [];
    day.push(r);
    ex.days.set(r.performedAt, day);
  }

  const out: ExerciseHistory[] = [];
  for (const [id, ex] of byExercise) {
    const dates = [...ex.days.keys()].sort();
    const scores = dates.map((d) => Math.max(...ex.days.get(d)!.map((s) => setScore(s.weight, s.reps))));
    const lastDate = dates[dates.length - 1];
    const last = ex.days.get(lastDate)!;
    const note = notes[id]?.trim();
    out.push({
      id,
      name: ex.name,
      sessions: dates.length,
      lastDate,
      lastSets: last.slice(0, 6).map((s) => fmtSet(s.weight, s.reps)).join(", "),
      bestWeightKg: Math.max(0, ...[...ex.days.values()].flat().map((s) => Number(s.weight) || 0)),
      trend: trendOf(scores),
      ...(note ? { note: note.slice(0, 200) } : {}),
    });
  }

  return out
    .sort((a, b) => (a.lastDate < b.lastDate ? 1 : a.lastDate > b.lastDate ? -1 : b.sessions - a.sessions))
    .slice(0, limit);
}
