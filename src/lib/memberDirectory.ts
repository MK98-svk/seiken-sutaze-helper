import { Member } from "@/types/member";

// Celé záznamy vidí iba admin, kouč, tréner a vlastník profilu (rozhoduje databáza).
// O ostatných členoch príde len verejná časť: bez e-mailu, dátumu narodenia, výšky a váhy.

const base = (r: any) => ({
  id: r.id,
  meno: r.meno,
  priezvisko: r.priezvisko,
  stupen: r.stupen,
  pohlavie: r.pohlavie ?? null,
  kata: r.kata,
  kobudo: r.kobudo,
  kumite: r.kumite,
  zlato: r.zlato ?? 0,
  striebro: r.striebro ?? 0,
  bronz: r.bronz ?? 0,
  isCompetitor: r.is_competitor ?? true,
  isTrainee: r.is_trainee ?? true,
});

export function mergeMembers(fullRows: any[], directoryRows: any[]): Member[] {
  const full = new Map<string, Member>();
  for (const r of fullRows ?? []) {
    full.set(r.id, {
      ...base(r),
      datumNarodenia: r.datum_narodenia ?? "",
      vyska: r.vyska ? Number(r.vyska) : null,
      vaha: r.vaha ? Number(r.vaha) : null,
      userId: r.user_id ?? null,
      email: r.email ?? null,
    });
  }
  const out: Member[] = [...full.values()];
  for (const r of directoryRows ?? []) {
    if (full.has(r.id)) continue;
    out.push({
      ...base(r),
      datumNarodenia: "",
      vyska: null,
      vaha: null,
      userId: null,
      email: null,
      restricted: true,
      vek: r.vek ?? null,
    });
  }
  return out.sort((a, b) => a.priezvisko.localeCompare(b.priezvisko, "sk") || a.id.localeCompare(b.id));
}
