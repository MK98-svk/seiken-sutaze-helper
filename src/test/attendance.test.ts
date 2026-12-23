import { describe, it, expect } from "vitest";
import { attendanceSummary, canMarkAttendance, countByTraining } from "@/lib/attendance";

const rows = [
  { trainingId: "t1", memberId: "a" },
  { trainingId: "t1", memberId: "b" },
  { trainingId: "t2", memberId: "a" },
  { trainingId: "x9", memberId: "a" },
];

describe("dochádzka", () => {
  it("spočíta prítomných na tréningu", () => {
    const c = countByTraining(rows);
    expect(c.get("t1")).toBe(2);
    expect(c.get("t2")).toBe(1);
    expect(c.get("t3")).toBeUndefined();
  });

  it("počíta účasť člena iba z tréningov daného mesiaca", () => {
    const s = attendanceSummary(["t1", "t2", "t3"], rows);
    expect(s.perMember.get("a")).toBe(2);
    expect(s.perMember.get("b")).toBe(1);
    expect(s.recorded).toBe(2);
  });

  it("zapisovať smie iba admin, kouč a tréner, nie bežný člen", () => {
    expect(canMarkAttendance(false, false, false)).toBe(false);
    expect(canMarkAttendance(true, false, false)).toBe(true);
    expect(canMarkAttendance(false, true, false)).toBe(true);
    expect(canMarkAttendance(false, false, true)).toBe(true);
  });
});
