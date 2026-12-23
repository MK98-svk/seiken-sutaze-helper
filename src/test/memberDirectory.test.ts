import { describe, expect, it } from "vitest";
import { mergeMembers } from "../lib/memberDirectory";

const pub = { stupen: "6. kyu", pohlavie: "D", kata: true, kobudo: false, kumite: true, zlato: 1, striebro: 0, bronz: 0 };

describe("member list privacy", () => {
  const own = { id: "a", meno: "Ema", priezvisko: "Nováková", ...pub, datum_narodenia: "2010-03-03", vyska: 170, vaha: 59, user_id: "u1", email: "ema@example.com" };
  const dir = [
    { id: "a", meno: "Ema", priezvisko: "Nováková", ...pub, vek: 16 },
    { id: "b", meno: "Jakub", priezvisko: "Adamec", ...pub, vek: 14 },
  ];
  const merged = mergeMembers([own], dir);

  it("keeps full details for the member's own profile", () => {
    const ema = merged.find((m) => m.id === "a")!;
    expect(ema).toMatchObject({ datumNarodenia: "2010-03-03", vyska: 170, vaha: 59, email: "ema@example.com", userId: "u1" });
    expect(ema.restricted).toBeUndefined();
  });

  it("shows other members without email, birth date, height and weight", () => {
    const jakub = merged.find((m) => m.id === "b")!;
    expect(jakub).toMatchObject({ meno: "Jakub", stupen: "6. kyu", zlato: 1, restricted: true, datumNarodenia: "", vyska: null, vaha: null, email: null, userId: null });
  });

  it("lists every member once, sorted by surname", () => {
    expect(merged.map((m) => m.id)).toEqual(["b", "a"]);
  });
});
