import { describe, expect, it } from "vitest";
import { firstNameMatches, indexSchedule, scheduleTime } from "../../supabase/functions/uventex-sync/schedule";

describe("Uventex schedule", () => {
  it("uses the official tatami order instead of the competitor-list order", () => {
    const schedule = indexSchedule([
      { ringName: "Sâmbătă #2", ringDivisions: [{ divisionCode: "WUKF-020", orderNumber: 8, timeStarted: "2025-12-03T11:39:00" }] },
    ]);

    expect(schedule.get("WUKF-020")).toMatchObject({ ringName: "Sâmbătă #2", orderNumber: 8 });
  });

  it("keeps the exact time shown by Uventex without shifting the timezone", () => {
    expect(scheduleTime("2025-12-03T11:39:00")).toBe("11:39");
    expect(scheduleTime("2025-12-03T09:00:00+0000")).toBe("09:00");
    expect(scheduleTime(null)).toBeNull();
  });

  it("matches Terezia with Tereza without confusing different first names", () => {
    expect(firstNameMatches("Terezia", "Tereza")).toBe(true);
    expect(firstNameMatches("Jakub", "Júlia")).toBe(false);
    expect(firstNameMatches("Ema", "Ela")).toBe(false);
  });
});
