import { describe, it, expect } from "vitest";
import { attendanceSummary, canMarkAttendance, countByTraining, selfCheckInWindow } from "@/lib/attendance";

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

describe("vlastné odkliknutie účasti", () => {
  // Pondelok 11. 1. 2027, tréning 18:00–20:00 (zimný čas = UTC+1)
  const t = { datum: "2027-01-11", casOd: "18:00", casDo: "20:00", trenujeme: true };
  const at = (hhmm: string, day = "2027-01-11") => new Date(`${day}T${hhmm}:00+01:00`);

  it("pred začiatkom tréningu je zatvorené", () => {
    expect(selfCheckInWindow(t, at("17:59"))?.state).toBe("pred");
  });

  it("je otvorené od 18:00 do 20:10", () => {
    expect(selfCheckInWindow(t, at("18:00"))?.state).toBe("otvorene");
    expect(selfCheckInWindow(t, at("20:10"))?.state).toBe("otvorene");
    expect(selfCheckInWindow(t, at("20:10"))?.closesAt).toBe("20:10");
  });

  it("po 20:10 sa už odkliknúť nedá", () => {
    expect(selfCheckInWindow(t, at("20:11"))?.state).toBe("po");
  });

  it("v iný deň ani pri zrušenom tréningu sa odkliknúť nedá", () => {
    expect(selfCheckInWindow(t, at("18:30", "2027-01-12"))).toBeNull();
    expect(selfCheckInWindow({ ...t, trenujeme: false }, at("18:30"))).toBeNull();
  });
});
