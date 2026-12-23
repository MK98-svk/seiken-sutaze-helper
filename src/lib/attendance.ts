// Výpočty dochádzky na tréningy. Prítomnosť = existuje záznam (tréning, člen).

export interface AttendanceRow {
  trainingId: string;
  memberId: string;
}

/** Počet prítomných na každom tréningu. */
export function countByTraining(rows: AttendanceRow[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of rows) out.set(r.trainingId, (out.get(r.trainingId) ?? 0) + 1);
  return out;
}

/**
 * Koľkokrát bol člen na tréningu z daných termínov.
 * `recorded` = počet termínov, na ktorých je zapísaný aspoň jeden človek (dochádzka sa robila).
 */
export function attendanceSummary(trainingIds: string[], rows: AttendanceRow[]) {
  const ids = new Set(trainingIds);
  const perMember = new Map<string, number>();
  const recorded = new Set<string>();
  const seen = new Set<string>();
  for (const r of rows) {
    if (!ids.has(r.trainingId)) continue;
    const key = `${r.trainingId}|${r.memberId}`;
    if (seen.has(key)) continue;
    seen.add(key);
    recorded.add(r.trainingId);
    perMember.set(r.memberId, (perMember.get(r.memberId) ?? 0) + 1);
  }
  return { perMember, recorded: recorded.size };
}

/** Dochádzku môže zapisovať iba admin, kouč alebo tréner. */
export function canMarkAttendance(isAdmin: boolean, isCoach: boolean, isTrainer: boolean) {
  return isAdmin || isCoach || isTrainer;
}
