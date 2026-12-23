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

/** O koľko minút po konci tréningu sa ešte dá odkliknúť vlastná účasť. */
export const SELF_CHECK_IN_GRACE_MIN = 10;

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const fromMin = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Dátum (RRRR-MM-DD) a minúty od polnoci v slovenskom čase, nezávisle od nastavenia telefónu. */
export function bratislavaNow(now: Date): { date: string; minutes: number } {
  const s = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Bratislava",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const [date, time] = s.split(" ");
  return { date, minutes: toMin(time) };
}

export type SelfCheckInState = "pred" | "otvorene" | "po";

/**
 * Vlastné odkliknutie účasti: iba v deň tréningu, od jeho začiatku do 10 minút po konci.
 * Rovnaké pravidlo vynucuje aj databáza; toto je len pre zobrazenie.
 */
export function selfCheckInWindow(
  t: { datum: string; casOd: string; casDo: string; trenujeme: boolean },
  now: Date
): { state: SelfCheckInState; opensAt: string; closesAt: string } | null {
  const { date, minutes } = bratislavaNow(now);
  if (!t.trenujeme || t.datum !== date) return null;
  const from = toMin(t.casOd);
  const to = toMin(t.casDo) + SELF_CHECK_IN_GRACE_MIN;
  const state: SelfCheckInState = minutes < from ? "pred" : minutes <= to ? "otvorene" : "po";
  return { state, opensAt: fromMin(from), closesAt: fromMin(to) };
}
