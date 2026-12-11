export interface UventexScheduleDivision {
  divisionCode: string;
  orderNumber: number;
  timeStarted?: string | null;
}

export interface UventexScheduleRing {
  ringName: string;
  ringDivisions?: UventexScheduleDivision[] | null;
}

export interface ScheduledDivision extends UventexScheduleDivision {
  ringName: string;
}

export function firstNameMatches(memberName: string, uventexName: string): boolean {
  const normalize = (value: string) => (value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").trim().split(" ")[0];
  const member = normalize(memberName);
  const uventex = normalize(uventexName);
  return member === uventex || (member.length >= 4 && uventex.length >= 4 && member.slice(0, 4) === uventex.slice(0, 4));
}

/** Uventex displays these timestamps as UTC; extracting the printed time avoids a timezone shift. */
export function scheduleTime(value?: string | null): string | null {
  return /T(\d{2}:\d{2})/.exec(value ?? "")?.[1] ?? null;
}

export function indexSchedule(rings: UventexScheduleRing[]): Map<string, ScheduledDivision> {
  const indexed = new Map<string, ScheduledDivision>();
  for (const ring of rings) {
    for (const division of ring.ringDivisions ?? []) {
      indexed.set(division.divisionCode, { ...division, ringName: ring.ringName });
    }
  }
  return indexed;
}
